import numpy as np


def build_vocab(text):
    return sorted(set(text))


def encode(text, vocab):
    index = {ch: i for i, ch in enumerate(vocab)}
    for ch in text:
        if ch not in index:
            raise ValueError(f"character {ch!r} is not in the vocabulary")
    return np.array([index[ch] for ch in text], dtype=int)


def decode(ids, vocab):
    return "".join(vocab[int(i)] for i in ids)


def get_batch(data, block, batch_size, rng):
    data = np.asarray(data)
    if len(data) < block + 1:
        raise ValueError("need at least block + 1 tokens")
    starts = rng.integers(0, len(data) - block, size=batch_size)
    x = np.stack([data[s:s + block] for s in starts])
    y = np.stack([data[s + 1:s + block + 1] for s in starts])
    return x, y


def init_params(cfg, rng):
    V, T, d, L = cfg["vocab"], cfg["block"], cfg["dim"], cfg["layers"]
    if d % cfg["heads"] != 0:
        raise ValueError("dim must be divisible by heads")
    normal = lambda *shape: rng.normal(0.0, 0.02, size=shape)
    residual = 1.0 / np.sqrt(2 * L)
    p = {"tok": normal(V, d), "pos": normal(T, d)}
    for i in range(L):
        p[f"h{i}.ln1.g"], p[f"h{i}.ln1.b"] = np.ones(d), np.zeros(d)
        p[f"h{i}.qkv"] = normal(d, 3 * d)
        p[f"h{i}.proj"] = normal(d, d) * residual
        p[f"h{i}.ln2.g"], p[f"h{i}.ln2.b"] = np.ones(d), np.zeros(d)
        p[f"h{i}.fc1"], p[f"h{i}.fc1.b"] = normal(d, 4 * d), np.zeros(4 * d)
        p[f"h{i}.fc2"], p[f"h{i}.fc2.b"] = normal(4 * d, d) * residual, np.zeros(d)
    p["ln_f.g"], p["ln_f.b"] = np.ones(d), np.zeros(d)
    p["head"] = normal(d, V)
    return p


def embed(params, idx):
    idx = np.asarray(idx)
    T = idx.shape[1]
    if T > params["pos"].shape[0]:
        raise ValueError("sequence is longer than the block size")
    return params["tok"][idx] + params["pos"][:T]


def softmax(z):
    e = np.exp(z - z.max(axis=-1, keepdims=True))
    return e / e.sum(axis=-1, keepdims=True)


def attention_forward(x, qkv, proj, heads):
    B, T, d = x.shape
    hd = d // heads
    split = lambda m: m.reshape(B, T, heads, hd).transpose(0, 2, 1, 3)
    q, k, v = (split(m) for m in np.split(x @ qkv, 3, axis=-1))
    scores = q @ k.transpose(0, 1, 3, 2) / np.sqrt(hd)
    future = np.triu(np.ones((T, T), dtype=bool), k=1)
    att = softmax(np.where(future, -1e9, scores))
    merged = (att @ v).transpose(0, 2, 1, 3).reshape(B, T, d)
    return merged @ proj, (x, qkv, proj, heads, q, k, v, att, merged)


def layer_norm_forward(x, g, b, eps=1e-5):
    centred = x - x.mean(axis=-1, keepdims=True)
    std = np.sqrt((centred ** 2).mean(axis=-1, keepdims=True) + eps)
    xhat = centred / std
    return g * xhat + b, (xhat, std, g)


def mlp_forward(x, w1, b1, w2, b2):
    h = x @ w1 + b1
    a = np.maximum(h, 0.0)
    return a @ w2 + b2, (x, w1, w2, h, a)


def block_forward(x, params, i, heads):
    p = lambda name: params[f"h{i}.{name}"]
    n1, c_ln1 = layer_norm_forward(x, p("ln1.g"), p("ln1.b"))
    a, c_att = attention_forward(n1, p("qkv"), p("proj"), heads)
    x = x + a
    n2, c_ln2 = layer_norm_forward(x, p("ln2.g"), p("ln2.b"))
    m, c_mlp = mlp_forward(n2, p("fc1"), p("fc1.b"), p("fc2"), p("fc2.b"))
    return x + m, (c_ln1, c_att, c_ln2, c_mlp)


def gpt_forward(params, cfg, idx):
    x = embed(params, idx)
    blocks = []
    for i in range(cfg["layers"]):
        x, c = block_forward(x, params, i, cfg["heads"])
        blocks.append(c)
    final, c_ln = layer_norm_forward(x, params["ln_f.g"], params["ln_f.b"])
    return final @ params["head"], (np.asarray(idx), blocks, c_ln, final)


def cross_entropy(logits, targets):
    targets = np.asarray(targets)
    n = targets.size
    shifted = logits - logits.max(axis=-1, keepdims=True)
    logp = shifted - np.log(np.exp(shifted).sum(axis=-1, keepdims=True))
    picked = np.take_along_axis(logp, targets[..., None], axis=-1)
    onehot = np.zeros_like(logp)
    np.put_along_axis(onehot, targets[..., None], 1.0, axis=-1)
    return float(-picked.mean()), (np.exp(logp) - onehot) / n


def layer_norm_backward(dout, cache):
    xhat, std, g = cache
    axes = tuple(range(dout.ndim - 1))
    dg, db = (dout * xhat).sum(axis=axes), dout.sum(axis=axes)
    d = dout * g
    along = (d * xhat).mean(axis=-1, keepdims=True)
    dx = (d - d.mean(axis=-1, keepdims=True) - xhat * along) / std
    return dx, dg, db


def mlp_backward(dout, cache):
    x, w1, w2, h, a = cache
    flat = lambda m: m.reshape(-1, m.shape[-1])
    dw2, db2 = flat(a).T @ flat(dout), flat(dout).sum(axis=0)
    dh = (dout @ w2.T) * (h > 0)
    dw1, db1 = flat(x).T @ flat(dh), flat(dh).sum(axis=0)
    return dh @ w1.T, dw1, db1, dw2, db2


def attention_backward(dout, cache):
    x, qkv, proj, heads, q, k, v, att, merged = cache
    B, T, d = x.shape
    hd = d // heads
    flat = lambda m: m.reshape(-1, m.shape[-1])
    dproj = flat(merged).T @ flat(dout)
    dz = (dout @ proj.T).reshape(B, T, heads, hd).transpose(0, 2, 1, 3)
    dv = att.transpose(0, 1, 3, 2) @ dz
    datt = dz @ v.transpose(0, 1, 3, 2)
    dscores = att * (datt - (datt * att).sum(axis=-1, keepdims=True)) / np.sqrt(hd)
    dq = dscores @ k
    dk = dscores.transpose(0, 1, 3, 2) @ q
    join = lambda m: m.transpose(0, 2, 1, 3).reshape(B, T, d)
    dall = np.concatenate([join(dq), join(dk), join(dv)], axis=-1)
    return dall @ qkv.T, flat(x).T @ flat(dall), dproj


def block_backward(dout, cache, i):
    c_ln1, c_att, c_ln2, c_mlp = cache
    g = {}
    dn2, g["fc1"], g["fc1.b"], g["fc2"], g["fc2.b"] = mlp_backward(dout, c_mlp)
    dx, g["ln2.g"], g["ln2.b"] = layer_norm_backward(dn2, c_ln2)
    dout = dout + dx
    dn1, g["qkv"], g["proj"] = attention_backward(dout, c_att)
    dx, g["ln1.g"], g["ln1.b"] = layer_norm_backward(dn1, c_ln1)
    return dout + dx, {f"h{i}.{name}": value for name, value in g.items()}


def loss_and_grads(params, cfg, x, y):
    logits, (idx, blocks, c_ln, final) = gpt_forward(params, cfg, x)
    loss, dlogits = cross_entropy(logits, y)
    grads = {"head": final.reshape(-1, final.shape[-1]).T @ dlogits.reshape(-1, dlogits.shape[-1])}
    d, grads["ln_f.g"], grads["ln_f.b"] = layer_norm_backward(dlogits @ params["head"].T, c_ln)
    for i in reversed(range(cfg["layers"])):
        d, g = block_backward(d, blocks[i], i)
        grads.update(g)
    grads["tok"] = np.zeros_like(params["tok"])
    np.add.at(grads["tok"], idx, d)
    grads["pos"] = np.zeros_like(params["pos"])
    grads["pos"][:idx.shape[1]] = d.sum(axis=0)
    return loss, grads


def adamw_step(params, grads, state, lr, beta1=0.9, beta2=0.99, eps=1e-8, weight_decay=0.01):
    state["t"] = state.get("t", 0) + 1
    t = state["t"]
    m, v = state.setdefault("m", {}), state.setdefault("v", {})
    for name, g in grads.items():
        m[name] = beta1 * m.get(name, 0.0) + (1 - beta1) * g
        v[name] = beta2 * v.get(name, 0.0) + (1 - beta2) * g ** 2
        mhat = m[name] / (1 - beta1 ** t)
        vhat = v[name] / (1 - beta2 ** t)
        decay = weight_decay if params[name].ndim == 2 else 0.0
        params[name] = params[name] - lr * (mhat / (np.sqrt(vhat) + eps) + decay * params[name])


def train(params, cfg, data, steps, batch_size, lr, rng):
    state, losses = {}, []
    for _ in range(steps):
        x, y = get_batch(data, cfg["block"], batch_size, rng)
        loss, grads = loss_and_grads(params, cfg, x, y)
        adamw_step(params, grads, state, lr)
        losses.append(loss)
    return losses


def generate(params, cfg, idx, n_new, rng, temperature=1.0, top_k=None):
    out = [int(i) for i in idx]
    for _ in range(n_new):
        window = np.array([out[-cfg["block"]:]])
        logits = gpt_forward(params, cfg, window)[0][0, -1]
        if temperature == 0:
            out.append(int(logits.argmax()))
            continue
        logits = logits / temperature
        if top_k is not None and top_k < logits.size:
            keep = np.argsort(-logits, kind="stable")[:top_k]
            masked = np.full(logits.size, -np.inf)
            masked[keep] = logits[keep]
            logits = masked
        out.append(int(rng.choice(logits.size, p=softmax(logits))))
    return np.array(out, dtype=int)


def perplexity(params, cfg, data):
    data, T = np.asarray(data), cfg["block"]
    starts = range(0, len(data) - T, T)
    x = np.stack([data[s:s + T] for s in starts])
    y = np.stack([data[s + 1:s + T + 1] for s in starts])
    return float(np.exp(cross_entropy(gpt_forward(params, cfg, x)[0], y)[0]))
