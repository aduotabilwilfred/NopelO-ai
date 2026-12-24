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


@case()
def loss_is_the_mean_over_all_positions(solution):
    r = np.random.default_rng(0); z, y = r.normal(size=(3, 4, 6)), r.integers(0, 6, size=(3, 4))
    p = np.exp(z) / np.exp(z).sum(-1, keepdims=True)
    want = -np.mean([np.log(p[b, t, y[b, t]]) for b in range(3) for t in range(4)])
    check.value(solution.cross_entropy(z, y)[0], want)


@case()
def gradient_matches_finite_differences(solution):
    r = np.random.default_rng(1); z, y = r.normal(size=(2, 3, 5)), r.integers(0, 5, size=(2, 3))
    d = solution.cross_entropy(z, y)[1]
    _match(lambda: solution.cross_entropy(z, y)[0], z, d)


@case()
def gradient_rows_sum_to_zero(solution):
    r = np.random.default_rng(2)
    d = solution.cross_entropy(r.normal(size=(2, 3, 5)), r.integers(0, 5, size=(2, 3)))[1]
    check.value(np.sum(d, axis=-1), np.zeros((2, 3)), atol=1e-12)


@case(check_type="stability")
def confident_and_wrong_is_still_finite(solution):
    loss, d = solution.cross_entropy(np.array([[[5000.0, 0.0]]]), np.array([[1]]))
    check.value(loss, 5000.0)
    check.value(d, [[[1.0, -1.0]]])


@case(check_type="edge")
def the_logits_are_left_alone(solution):
    z = np.random.default_rng(3).normal(size=(1, 2, 3)); keep = z.copy()
    solution.cross_entropy(z, np.array([[0, 1]]))
    check.value(z, keep)


@case(check_type="edge")
def earlier_steps_are_still_in_the_file(solution):
    for name in ["build_vocab", "encode", "decode", "get_batch", "init_params", "embed", "softmax", "attention_forward", "layer_norm_forward", "mlp_forward", "block_forward", "gpt_forward"]:
        getattr(solution, name)
