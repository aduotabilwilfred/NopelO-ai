import numpy as np
from nopelo_testing import case, check


@case()
def matches_the_closed_form_on_random_data(solution):
    rng = np.random.default_rng(0)
    X = rng.normal(size=(20, 3))
    y = rng.normal(size=20)
    A = np.hstack([np.ones((20, 1)), X])
    P = 0.7 * np.eye(4)
    P[0, 0] = 0
    check.value(solution.ridge_fit(X, y, 0.7), np.linalg.solve(A.T @ A + P, A.T @ y))


@case()
def the_intercept_is_not_shrunk(solution):
    X = np.array([[-1.0], [0.0], [1.0]])
    theta = solution.ridge_fit(X, np.array([10.0, 10.0, 10.0]) + 2.0 * X[:, 0], 1000.0)
    check.value(theta[0], 10.0, atol=1e-6)


@case()
def a_huge_alpha_flattens_the_weights(solution):
    rng = np.random.default_rng(1)
    X = rng.normal(size=(30, 4))
    y = 5.0 + X @ np.array([1.0, -2.0, 3.0, 0.5])
    theta = solution.ridge_fit(X, y, 1e9)
    check.value(theta[1:], np.zeros(4), atol=1e-4)
    check.value(theta[0], y.mean(), atol=1e-4)


@case()
def more_alpha_means_smaller_weights(solution):
    rng = np.random.default_rng(2)
    X = rng.normal(size=(25, 3))
    y = X @ np.array([2.0, -1.0, 1.0]) + rng.normal(size=25)
    norms = [np.linalg.norm(solution.ridge_fit(X, y, a)[1:]) for a in (0.0, 1.0, 10.0, 100.0)]
    check.value(bool(norms[0] > norms[1] > norms[2] > norms[3]), True)


@case()
def alpha_is_not_scaled_by_the_sample_count(solution):
    X = np.array([[-1.0], [0.0], [1.0], [-1.0], [0.0], [1.0]])
    y = 2.0 * X[:, 0]
    check.value(solution.ridge_fit(X, y, 2.0)[1], 8.0 / (4.0 + 2.0))


@case()
def duplicate_columns_with_alpha_zero(solution):
    x = np.array([[0.0], [1.0], [2.0]])
    X = np.hstack([x, x])
    y = 1.0 + 2.0 * x[:, 0]
    theta = solution.ridge_fit(X, y, 0.0)
    check.finite(theta)
    check.value(theta[0] + X @ theta[1:], y, atol=1e-8)


@case()
def the_inputs_are_not_changed(solution):
    X = np.array([[0.0], [1.0], [2.0]])
    y = np.array([1.0, 2.0, 4.0])
    solution.ridge_fit(X, y, 1.0)
    check.value(X, [[0], [1], [2]])
    check.value(y, [1, 2, 4])


@case(check_type="shape")
def one_weight_per_feature_plus_the_intercept(solution):
    check.shape(solution.ridge_fit(np.random.default_rng(0).normal(size=(8, 5)), np.arange(8.0), 1.0), (6,))


@case(check_type="edge")
def a_negative_alpha_raises(solution):
    check.raises(lambda: solution.ridge_fit(np.ones((3, 1)), np.ones(3), -1.0), ValueError)


@case(check_type="edge")
def mismatched_rows_raise(solution):
    check.raises(lambda: solution.ridge_fit(np.ones((3, 1)), np.ones(2), 1.0), ValueError)
