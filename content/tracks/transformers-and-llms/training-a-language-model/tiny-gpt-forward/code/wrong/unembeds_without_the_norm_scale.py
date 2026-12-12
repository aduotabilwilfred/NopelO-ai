import numpy as np


import numpy as np


def _ln(z, g, b):
    m = z.mean(axis=-1, keepdims=True)
    v = z.var(axis=-1, keepdims=True)
    return (z - m) / np.sqrt(v + 1e-5) * g + b


def _gelu(z):
    return 0.5 * z * (1.0 + np.tanh(np.sqrt(2.0 / np.pi) * (z + 0.044715 * z ** 3)))


def positional_encoding(T, d):
    pos = np.arange(T)[:, None]
    i = np.arange(d // 2)[None, :]
    angle = pos / (10000.0 ** (2 * i / d))
    pe = np.zeros((T, d))
    pe[:, 0::2] = np.sin(angle)
    pe[:, 1::2] = np.cos(angle)
    return pe


def transformer_block(x, p):
    T, d = x.shape
    H = int(p["n_heads"])
    dh = d // H
    h = _ln(x, p["ln1_g"], p["ln1_b"])
    Q, K, V = h @ p["Wq"], h @ p["Wk"], h @ p["Wv"]
    mask = np.triu(np.ones((T, T), dtype=bool), k=1)
    outs = []
    for i in range(H):
        s = slice(i * dh, (i + 1) * dh)
        S = Q[:, s] @ K[:, s].T / np.sqrt(dh)
        S = np.where(mask, -np.inf, S)
        E = np.exp(S - S.max(axis=1, keepdims=True))
        outs.append((E / E.sum(axis=1, keepdims=True)) @ V[:, s])
    x = x + np.concatenate(outs, axis=1) @ p["Wo"]
    h = _ln(x, p["ln2_g"], p["ln2_b"])
    return x + _gelu(h @ p["W1"] + p["b1"]) @ p["W2"] + p["b2"]


def tiny_gpt_logits(ids, params):
    ids = np.asarray(ids)
    emb = np.asarray(params["tok_emb"], dtype=float)
    if ids.ndim != 1 or ids.shape[0] < 1 or not np.issubdtype(ids.dtype, np.integer):
        raise ValueError("ids must be a non-empty 1-D integer array")
    if ids.min() < 0 or ids.max() >= emb.shape[0]:
        raise ValueError("token id outside the vocabulary")
    T, d = ids.shape[0], emb.shape[1]
    x = emb[ids] + positional_encoding(T, d)
    for block in params["blocks"]:
        x = transformer_block(x, block)
    x = _ln(x, np.ones_like(params["lnf_g"]), np.zeros_like(params["lnf_b"]))
    return x @ emb.T
