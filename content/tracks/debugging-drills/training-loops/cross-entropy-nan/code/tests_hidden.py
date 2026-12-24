import numpy as np
from nopelo_testing import case, check


@case()
def matches_a_reference_on_normal_logits(solution):
    rng = np.random.default_rng(0); z = rng.normal(size=(8, 5)); y = rng.integers(0, 5, size=8)
    p = np.exp(z) / np.exp(z).sum(1, keepdims=True)
    check.value(solution.cross_entropy_from_logits(z, y), -np.mean(np.log(p[np.arange(8), y])))


@case(check_type="stability")
def huge_logits_do_not_overflow(solution):
    z = np.array([[1000.0, 0.0, -1000.0], [0.0, 2000.0, 5.0]]); y = np.array([0, 1])
    check.finite(solution.cross_entropy_from_logits(z, y))
    check.value(solution.cross_entropy_from_logits(z, y), 0.0, atol=1e-6)


@case(check_type="stability")
def a_confidently_wrong_prediction_has_a_finite_loss(solution):
    z = np.array([[800.0, 0.0]]); y = np.array([1])
    check.value(solution.cross_entropy_from_logits(z, y), 800.0)


@case()
def adding_a_constant_to_a_row_changes_nothing(solution):
    rng = np.random.default_rng(1); z = rng.normal(size=(6, 4)); y = rng.integers(0, 4, size=6)
    check.value(solution.cross_entropy_from_logits(z + 123.0, y), solution.cross_entropy_from_logits(z, y))


@case()
def equal_logits_give_log_of_the_class_count(solution):
    check.value(solution.cross_entropy_from_logits(np.zeros((3, 4)), [0, 1, 2]), np.log(4))


@case()
def the_loss_is_a_mean_over_the_batch(solution):
    z = np.array([[3.0, 0.0], [0.0, 3.0]]); y = np.array([0, 0])
    one = solution.cross_entropy_from_logits(z[:1], y[:1]); two = solution.cross_entropy_from_logits(z[1:], y[1:])
    check.value(solution.cross_entropy_from_logits(z, y), (one + two) / 2)
