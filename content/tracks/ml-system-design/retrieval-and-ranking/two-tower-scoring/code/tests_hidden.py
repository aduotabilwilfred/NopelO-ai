import numpy as np
from nopelo_testing import case, check


@case()
def matches_a_reference(solution):
    rng = np.random.default_rng(0)
    U, V = rng.normal(size=(5, 3)), rng.normal(size=(5, 3))
    L = U @ V.T
    P = np.exp(L) / np.exp(L).sum(1, keepdims=True)
    check.value(solution.in_batch_softmax_loss(U, V), -np.mean(np.log(np.diag(P))))


@case()
def rows_not_columns(solution):
    # an asymmetric batch tells row-softmax and column-softmax apart
    U = np.array([[2.0, 0.0], [0.0, 0.0], [0.0, 1.0]])
    V = np.array([[1.0, 0.0], [1.0, 1.0], [0.0, 2.0]])
    L = U @ V.T
    P = np.exp(L) / np.exp(L).sum(1, keepdims=True)
    check.value(solution.in_batch_softmax_loss(U, V), -np.mean(np.log(np.diag(P))))


@case()
def lower_temperature_sharpens(solution):
    U = np.eye(3)
    a = solution.in_batch_softmax_loss(U, U, 1.0)
    b = solution.in_batch_softmax_loss(U, U, 0.1)
    check.value(bool(b < a), True)


@case()
def a_perfect_batch_is_near_zero(solution):
    check.value(solution.in_batch_softmax_loss(np.eye(4) * 50, np.eye(4)), 0.0, atol=1e-6)


@case()
def uniform_scores_give_log_b(solution):
    check.value(solution.in_batch_softmax_loss(np.zeros((4, 2)), np.zeros((4, 2))), np.log(4))


@case()
def uses_the_temperature(solution):
    U = np.array([[1.0, 0.0], [0.5, 0.5]])
    V = np.array([[1.0, 0.0], [0.0, 1.0]])
    L = U @ V.T / 0.5
    P = np.exp(L) / np.exp(L).sum(1, keepdims=True)
    check.value(solution.in_batch_softmax_loss(U, V, 0.5), -np.mean(np.log(np.diag(P))))


@case(check_type="stability")
def large_scores_stay_finite(solution):
    out = solution.in_batch_softmax_loss(np.eye(3) * 1000, np.eye(3))
    check.finite(out)


@case(check_type="edge")
def a_single_pair_has_zero_loss(solution):
    check.value(solution.in_batch_softmax_loss([[1.0, 2.0]], [[3.0, 4.0]]), 0.0)


@case(check_type="edge")
def mismatched_shapes_raise(solution):
    check.raises(lambda: solution.in_batch_softmax_loss(np.ones((2, 3)), np.ones((3, 3))), ValueError)


@case(check_type="edge")
def bad_temperature_raises(solution):
    check.raises(lambda: solution.in_batch_softmax_loss(np.eye(2), np.eye(2), 0), ValueError)
