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


@case()
def greedy_takes_the_best_token(solution):
    p = _params(); out = solution.generate(p, CFG, [1, 2], 1, np.random.default_rng(0), temperature=0)
    best = int(np.argmax(solution.gpt_forward(p, CFG, np.array([[1, 2]]))[0][0, -1]))
    check.value(out, [1, 2, best])


@case()
def a_blank_model_is_unsure_between_all_tokens(solution):
    p = _params(); p["head"] = p["head"] * 0
    check.value(solution.perplexity(p, CFG, np.arange(20) % 5), 5.0)
