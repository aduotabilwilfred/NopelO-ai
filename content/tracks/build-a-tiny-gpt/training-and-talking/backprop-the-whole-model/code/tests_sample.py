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
def a_gradient_for_every_weight(solution):
    p = _params(); loss, g = solution.loss_and_grads(p, CFG, np.array([[0, 1, 2, 3]]), np.array([[1, 2, 3, 4]]))
    check.value(sorted(g) == sorted(p), True)
    for name in p:
        check.shape(g[name], p[name].shape)


@case()
def head_gradient_on_one_entry(solution):
    p = _params(); x, y = np.array([[0, 1]]), np.array([[1, 2]])
    g = solution.loss_and_grads(p, CFG, x, y)[1]
    f = lambda: solution.cross_entropy(solution.gpt_forward(p, CFG, x)[0], y)[0]
    p["head"][0, 0] += 1e-5; up = f(); p["head"][0, 0] -= 2e-5; down = f()
    check.value(g["head"][0, 0], (up - down) / 2e-5, rtol=1e-3, atol=1e-7)
