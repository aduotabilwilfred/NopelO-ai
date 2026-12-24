import numpy as np
from nopelo_testing import case, check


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


def _setup(solution, seed, heads=2, T=4):
    r = np.random.default_rng(seed)
    x, qkv, proj, w = r.normal(size=(2, T, 8)), r.normal(size=(8, 24)) * 0.5, r.normal(size=(8, 8)), r.normal(size=(2, T, 8))
    _, cache = solution.attention_forward(x, qkv, proj, heads)
    return x, qkv, proj, solution.attention_backward(w, cache), lambda: float((solution.attention_forward(x, qkv, proj, heads)[0] * w).sum())


@case()
def projection_gradient(solution):
    x, qkv, proj, g, f = _setup(solution, 0)
    _match(f, proj, g[2])


@case()
def value_gradient(solution):
    x, qkv, proj, g, f = _setup(solution, 1)
    check.shape(g[1], (8, 24))
    part = np.array(g[1]); view = qkv[:, 16:].copy()
    def loss():
        qkv[:, 16:] = view
        return f()
    _match(loss, view, part[:, 16:])


@case()
def query_and_key_gradient(solution):
    x, qkv, proj, g, f = _setup(solution, 2)
    view = qkv[:, :16].copy()
    def loss():
        qkv[:, :16] = view
        return f()
    _match(loss, view, np.array(g[1])[:, :16])


@case()
def input_gradient(solution):
    x, qkv, proj, g, f = _setup(solution, 3)
    _match(f, x, g[0])


@case()
def works_with_one_and_four_heads(solution):
    for heads in (1, 4):
        x, qkv, proj, g, f = _setup(solution, 4, heads)
        _match(f, qkv, g[1])


@case()
def a_token_gets_no_gradient_from_earlier_outputs(solution):
    r = np.random.default_rng(5); x = r.normal(size=(1, 4, 8))
    _, cache = solution.attention_forward(x, r.normal(size=(8, 24)), r.normal(size=(8, 8)), 2)
    d = np.zeros((1, 4, 8)); d[0, 1] = 1.0
    check.value(solution.attention_backward(d, cache)[0][0, 2:], np.zeros((2, 8)))


@case(check_type="edge")
def earlier_steps_are_still_in_the_file(solution):
    for name in ["build_vocab", "encode", "decode", "get_batch", "init_params", "embed", "softmax", "attention_forward", "layer_norm_forward", "mlp_forward", "block_forward", "gpt_forward", "cross_entropy", "layer_norm_backward", "mlp_backward"]:
        getattr(solution, name)
