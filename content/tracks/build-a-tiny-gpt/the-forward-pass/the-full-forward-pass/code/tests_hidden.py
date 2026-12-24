import numpy as np
from nopelo_testing import case, check


CFG = dict(vocab=5, block=4, dim=8, heads=2, layers=2)


def _params(cfg=CFG, seed=0):
    """Weights made by the tests, so a step is judged on its own."""
    r = np.random.default_rng(seed)
    V, T, d = cfg["vocab"], cfg["block"], cfg["dim"]
    w = lambda *s: r.normal(0, 0.3, size=s)
    p = {"tok": w(V, d), "pos": w(T, d)}
    for i in range(cfg["layers"]):
        for n in ("ln1", "ln2"):
            p[f"h{i}.{n}.g"], p[f"h{i}.{n}.b"] = 1 + w(d), w(d)
        p[f"h{i}.qkv"], p[f"h{i}.proj"] = w(d, 3 * d), w(d, d)
        p[f"h{i}.fc1"], p[f"h{i}.fc1.b"] = w(d, 4 * d), w(4 * d)
        p[f"h{i}.fc2"], p[f"h{i}.fc2.b"] = w(4 * d, d), w(d)
    p["ln_f.g"], p["ln_f.b"], p["head"] = 1 + w(d), w(d), w(d, V)
    return p


def _ref(p, cfg, idx):
    ln = lambda x, n: p[n + ".g"] * (x - x.mean(-1, keepdims=True)) / np.sqrt(x.var(-1, keepdims=True) + 1e-5) + p[n + ".b"]
    x = p["tok"][idx] + p["pos"][:idx.shape[1]]; B, T, d = x.shape; H = cfg["heads"]; hd = d // H
    for i in range(cfg["layers"]):
        m = ln(x, f"h{i}.ln1") @ p[f"h{i}.qkv"]; out = np.zeros_like(x)
        for h in range(H):
            q, k, v = (m[..., j * d + h * hd:j * d + (h + 1) * hd] for j in range(3))
            s = q @ k.transpose(0, 2, 1) / np.sqrt(hd); s = np.where(np.tril(np.ones((T, T))) > 0, s, -np.inf)
            w = np.exp(s - s.max(-1, keepdims=True)); out[..., h * hd:(h + 1) * hd] = w / w.sum(-1, keepdims=True) @ v
        x = x + out @ p[f"h{i}.proj"]
        x = x + np.maximum(ln(x, f"h{i}.ln2") @ p[f"h{i}.fc1"] + p[f"h{i}.fc1.b"], 0) @ p[f"h{i}.fc2"] + p[f"h{i}.fc2.b"]
    return ln(x, "ln_f") @ p["head"]


@case()
def matches_an_independent_model(solution):
    idx = np.random.default_rng(2).integers(0, 5, size=(3, 4))
    check.value(solution.gpt_forward(_params(), CFG, idx)[0], _ref(_params(), CFG, idx))


@case()
def uses_the_number_of_layers_and_heads_in_cfg(solution):
    for cfg in (dict(CFG, layers=1), dict(CFG, layers=3, heads=4)):
        idx = np.array([[1, 2, 3, 4]])
        check.value(solution.gpt_forward(_params(cfg), cfg, idx)[0], _ref(_params(cfg), cfg, idx))


@case()
def the_whole_model_is_causal(solution):
    p = _params(); f = lambda ids: solution.gpt_forward(p, CFG, np.array([ids]))[0][0]
    check.value(f([1, 2, 3, 4])[:2], f([1, 2, 0, 0])[:2])


@case()
def shorter_windows_work(solution):
    p = _params(); f = lambda ids: solution.gpt_forward(p, CFG, np.array([ids]))[0][0]
    check.value(f([3]), f([3, 1, 4, 1])[:1])


@case()
def your_own_init_starts_near_uniform(solution):
    p = solution.init_params(CFG, np.random.default_rng(0))
    z = solution.gpt_forward(p, CFG, np.array([[0, 1, 2, 3]]))[0]
    check.bounded(np.abs(z).max(), 0.0, 0.5)


@case(check_type="edge")
def the_weights_are_left_alone(solution):
    p, keep = _params(), _params()
    solution.gpt_forward(p, CFG, np.array([[0, 1]]))
    for name in keep:
        check.value(p[name], keep[name])


@case(check_type="edge")
def earlier_steps_are_still_in_the_file(solution):
    for name in ["build_vocab", "encode", "decode", "get_batch", "init_params", "embed", "softmax", "attention_forward", "layer_norm_forward", "mlp_forward"]:
        getattr(solution, name)
