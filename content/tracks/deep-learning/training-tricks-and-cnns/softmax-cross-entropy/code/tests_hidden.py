import numpy as np
from nopelo_testing import case, check


def _ref(z, y):
    p = np.exp(z - z.max(1, keepdims=True)); p /= p.sum(1, keepdims=True)
    n = len(z)
    g = p.copy(); g[np.arange(n), y] -= 1
    return float(-np.log(p[np.arange(n), y]).mean()), g / n


@case()
def matches_a_reference_on_random_data(solution):
    rng = np.random.default_rng(0)
    z = rng.normal(size=(6, 4)) * 2; y = rng.integers(0, 4, size=6)
    loss, d = solution.softmax_cross_entropy(z, y)
    rl, rd = _ref(z, y)
    check.value(loss, rl)
    check.value(d, rd)


@case()
def a_confident_correct_prediction_has_a_small_loss(solution):
    loss, _ = solution.softmax_cross_entropy(np.array([[10.0, 0.0, 0.0]]), np.array([0]))
    check.value(bool(loss < 1e-3), True)


@case()
def a_confident_wrong_prediction_has_a_large_loss(solution):
    loss, _ = solution.softmax_cross_entropy(np.array([[10.0, 0.0, 0.0]]), np.array([1]))
    check.value(loss, 10.0, atol=1e-3)


@case()
def the_loss_is_a_mean_over_the_batch(solution):
    loss, _ = solution.softmax_cross_entropy(np.zeros((4, 2)), np.array([0, 1, 0, 1]))
    check.value(loss, np.log(2))


@case()
def the_gradient_is_divided_by_the_batch_size(solution):
    _, d = solution.softmax_cross_entropy(np.zeros((4, 2)), np.array([0, 1, 0, 1]))
    check.value(d[0], [-0.125, 0.125])


@case()
def every_gradient_row_sums_to_zero(solution):
    rng = np.random.default_rng(1)
    _, d = solution.softmax_cross_entropy(rng.normal(size=(5, 3)), np.array([0, 1, 2, 1, 0]))
    check.value(d.sum(axis=1), np.zeros(5), atol=1e-12)


@case()
def matches_finite_differences(solution):
    rng = np.random.default_rng(2)
    z = rng.normal(size=(3, 4)); y = np.array([1, 0, 3])
    _, d = solution.softmax_cross_entropy(z, y)
    num = np.zeros_like(z)
    for idx in np.ndindex(*z.shape):
        a, b = z.copy(), z.copy()
        a[idx] += 1e-6; b[idx] -= 1e-6
        num[idx] = (solution.softmax_cross_entropy(a, y)[0] - solution.softmax_cross_entropy(b, y)[0]) / 2e-6
    check.value(d, num, atol=1e-6)


@case(check_type="edge")
def huge_logits_stay_finite(solution):
    loss, d = solution.softmax_cross_entropy(np.array([[1000.0, 0.0], [0.0, 1000.0]]), np.array([0, 0]))
    check.finite(loss)
    check.finite(d)
    check.value(loss, 500.0)


@case()
def adding_a_constant_to_the_logits_changes_nothing(solution):
    z = np.random.default_rng(3).normal(size=(3, 3)); y = np.array([0, 2, 1])
    a = solution.softmax_cross_entropy(z, y)
    b = solution.softmax_cross_entropy(z + 50.0, y)
    check.value(a[0], b[0])
    check.value(a[1], b[1])


@case()
def the_inputs_are_not_changed(solution):
    z = np.array([[1.0, 2.0]]); y = np.array([1])
    solution.softmax_cross_entropy(z, y)
    check.value(z, [[1.0, 2.0]])


@case(check_type="shape")
def gradient_shape(solution):
    _, d = solution.softmax_cross_entropy(np.zeros((5, 3)), np.zeros(5, dtype=int))
    check.shape(d, (5, 3))


@case(check_type="edge")
def a_label_out_of_range_raises(solution):
    check.raises(lambda: solution.softmax_cross_entropy(np.zeros((2, 3)), np.array([0, 3])), ValueError)


@case(check_type="edge")
def a_negative_label_raises(solution):
    check.raises(lambda: solution.softmax_cross_entropy(np.zeros((2, 3)), np.array([0, -1])), ValueError)


@case(check_type="edge")
def a_length_mismatch_raises(solution):
    check.raises(lambda: solution.softmax_cross_entropy(np.zeros((2, 3)), np.array([0])), ValueError)
