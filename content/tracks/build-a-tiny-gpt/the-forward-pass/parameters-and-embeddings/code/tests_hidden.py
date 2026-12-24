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
def exactly_the_named_arrays(solution):
    p = solution.init_params(CFG, np.random.default_rng(0)); want = _params()
    check.value(sorted(p) == sorted(want), True)
    for name in want:
        check.shape(p[name], want[name].shape)


@case()
def gains_are_ones_and_biases_zeros(solution):
    p = solution.init_params(CFG, np.random.default_rng(0))
    for name in p:
        if name.endswith(".g"):
            check.value(p[name], np.ones_like(p[name]))
        if name.endswith(".b"):
            check.value(p[name], np.zeros_like(p[name]))


@case()
def spread_of_the_weights(solution):
    p = solution.init_params(dict(vocab=200, block=100, dim=64, heads=4, layers=8), np.random.default_rng(1))
    for name in ("tok", "pos", "head", "h3.qkv", "h3.fc1"):
        check.value(np.std(p[name]), 0.02, rtol=0.05)
    for name in ("h0.proj", "h7.proj", "h3.fc2"):
        check.value(np.std(p[name]), 0.02 / 4, rtol=0.05)


@case()
def layers_do_not_share_weights(solution):
    p = solution.init_params(CFG, np.random.default_rng(0))
    check.value(bool(np.allclose(p["h0.qkv"], p["h1.qkv"])), False)
    p["h0.ln1.g"][0] = 5.0
    check.value(p["h1.ln1.g"][0], 1.0)


@case()
def same_seed_same_weights(solution):
    a = solution.init_params(CFG, np.random.default_rng(5)); b = solution.init_params(CFG, np.random.default_rng(5))
    check.value(a["head"], b["head"])


@case()
def embed_on_a_batch(solution):
    p = _params(); idx = np.array([[0, 1, 2], [4, 4, 3]])
    check.value(solution.embed(p, idx), p["tok"][idx] + p["pos"][:3])


@case(check_type="edge")
def bad_sizes_raise(solution):
    check.raises(lambda: solution.init_params(dict(CFG, heads=3), np.random.default_rng(0)), ValueError)
    check.raises(lambda: solution.embed(_params(), np.zeros((1, 5), dtype=int)), ValueError)


@case(check_type="edge")
def earlier_steps_are_still_in_the_file(solution):
    for name in ["build_vocab", "encode", "decode", "get_batch"]:
        getattr(solution, name)
