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


def _slope(f, arr, spots=12, seed=0, eps=1e-5):
    """Finite-difference slope of f at a few entries of arr (changed in place, then restored)."""
    r = np.random.default_rng(seed); flat = arr.reshape(-1)
    at = r.choice(flat.size, size=min(spots, flat.size), replace=False); out = []
    for i in at:
        old = flat[i]
        flat[i] = old + eps; up = f()
        flat[i] = old - eps; down = f()
        flat[i] = old; out.append((up - down) / (2 * eps))
    return at, np.array(out)


def _match(f, arr, grad):
    check.shape(grad, arr.shape)
    at, want = _slope(f, arr)
    check.value(np.asarray(grad).reshape(-1)[at], want, rtol=1e-4, atol=1e-6)


def _all(solution, names, x, y, cfg=CFG):
    p = _params(cfg); loss, g = solution.loss_and_grads(p, cfg, x, y)
    f = lambda: solution.cross_entropy(solution.gpt_forward(p, cfg, x)[0], y)[0]
    check.value(loss, f())
    for name in names:
        _match(f, p[name], g[name])


X = np.array([[0, 1, 1, 2], [3, 3, 3, 0]])
Y = np.array([[1, 1, 2, 4], [3, 3, 0, 1]])


@case()
def head_and_final_norm(solution):
    _all(solution, ["head", "ln_f.g", "ln_f.b"], X, Y)


@case()
def last_block(solution):
    _all(solution, [n for n in _params() if n.startswith("h1.")], X, Y)


@case()
def first_block(solution):
    _all(solution, [n for n in _params() if n.startswith("h0.")], X, Y)


@case()
def token_table_with_repeated_tokens(solution):
    _all(solution, ["tok"], X, Y)


@case()
def positions_with_a_short_window(solution):
    _all(solution, ["pos", "tok"], X[:, :3], Y[:, :3])


@case()
def one_layer_and_three_layers(solution):
    for L in (1, 3):
        _all(solution, ["h0.qkv", "tok"], X, Y, dict(CFG, layers=L))


@case()
def block_on_its_own(solution):
    p = _params(); r = np.random.default_rng(7); x, w = r.normal(size=(1, 3, 8)), r.normal(size=(1, 3, 8))
    dx, g = solution.block_backward(w, solution.block_forward(x, p, 1, 2)[1], 1)
    check.value(sorted(g) == sorted(n for n in p if n.startswith("h1.")), True)
    _match(lambda: float((solution.block_forward(x, p, 1, 2)[0] * w).sum()), x, dx)


@case(check_type="edge")
def the_weights_are_left_alone(solution):
    p, keep = _params(), _params(); solution.loss_and_grads(p, CFG, X, Y)
    for name in keep:
        check.value(p[name], keep[name])


@case(check_type="edge")
def earlier_steps_are_still_in_the_file(solution):
    for name in ["build_vocab", "encode", "decode", "get_batch", "init_params", "embed", "softmax", "attention_forward", "layer_norm_forward", "mlp_forward", "block_forward", "gpt_forward", "cross_entropy", "layer_norm_backward", "mlp_backward", "attention_backward"]:
        getattr(solution, name)
