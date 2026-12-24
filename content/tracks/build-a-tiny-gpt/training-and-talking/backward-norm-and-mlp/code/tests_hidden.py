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


def _norm(solution, seed):
    r = np.random.default_rng(seed)
    x, g, b, w = r.normal(1, 2, size=(2, 3, 6)), r.normal(size=6), r.normal(size=6), r.normal(size=(2, 3, 6))
    _, cache = solution.layer_norm_forward(x, g, b)
    return x, g, b, solution.layer_norm_backward(w, cache), lambda: float((solution.layer_norm_forward(x, g, b)[0] * w).sum())


def _mlp(solution, seed):
    r = np.random.default_rng(seed)
    a = [r.normal(size=(2, 3, 4)), r.normal(size=(4, 16)), r.normal(size=16), r.normal(size=(16, 4)), r.normal(size=4)]
    w = r.normal(size=(2, 3, 4)); _, cache = solution.mlp_forward(*a)
    return a, solution.mlp_backward(w, cache), lambda: float((solution.mlp_forward(*a)[0] * w).sum())


@case()
def layer_norm_input_gradient(solution):
    x, g, b, grads, f = _norm(solution, 0)
    _match(f, x, grads[0])


@case()
def layer_norm_gain_and_bias_gradients(solution):
    x, g, b, grads, f = _norm(solution, 1)
    _match(f, g, grads[1])
    _match(f, b, grads[2])


@case()
def mlp_input_gradient(solution):
    a, grads, f = _mlp(solution, 2)
    _match(f, a[0], grads[0])


@case()
def mlp_weight_gradients(solution):
    a, grads, f = _mlp(solution, 3)
    for arr, grad in zip(a[1:], grads[1:]):
        _match(f, arr, grad)


@case()
def shifting_a_vector_changes_nothing(solution):
    x, g, b, grads, f = _norm(solution, 4)
    check.value(np.sum(grads[0], axis=-1), np.zeros((2, 3)), atol=1e-9)


@case(check_type="edge")
def dout_is_left_alone(solution):
    r = np.random.default_rng(5); x = r.normal(size=(1, 2, 4)); d = r.normal(size=(1, 2, 4)); keep = d.copy()
    solution.layer_norm_backward(d, solution.layer_norm_forward(x, np.ones(4), np.zeros(4))[1])
    solution.mlp_backward(d, solution.mlp_forward(x, np.ones((4, 8)), np.zeros(8), np.ones((8, 4)), np.zeros(4))[1])
    check.value(d, keep)


@case(check_type="edge")
def earlier_steps_are_still_in_the_file(solution):
    for name in ["build_vocab", "encode", "decode", "get_batch", "init_params", "embed", "softmax", "attention_forward", "layer_norm_forward", "mlp_forward", "block_forward", "gpt_forward", "cross_entropy"]:
        getattr(solution, name)
