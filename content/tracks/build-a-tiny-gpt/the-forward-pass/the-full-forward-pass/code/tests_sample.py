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


@case(check_type="shape")
def one_score_per_vocabulary_entry(solution):
    logits, _ = solution.gpt_forward(_params(), CFG, np.array([[0, 1, 2]]))
    check.shape(logits, (1, 3, 5))


@case()
def silent_layers_leave_the_stream_alone(solution):
    p = _params()
    for name in ("h0.proj", "h0.fc2", "h0.fc2.b"):
        p[name] = p[name] * 0
    x = np.random.default_rng(1).normal(size=(1, 3, 8))
    check.value(solution.block_forward(x, p, 0, 2)[0], x)
