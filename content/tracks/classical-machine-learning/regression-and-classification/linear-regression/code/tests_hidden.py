import numpy as np
from nopelo_testing import case, check


@case()
def recovers_the_weights_from_clean_data(solution):
    rng = np.random.default_rng(0)
    X = rng.normal(size=(30, 4))
    w = np.array([0.5, -1.0, 2.0, 0.0])
    check.value(solution.fit_linear(X, 3.0 + X @ w), np.concatenate([[3.0], w]))


@case()
def noisy_data_matches_the_normal_equation(solution):
    rng = np.random.default_rng(1)
    X = rng.normal(size=(40, 3))
    y = rng.normal(size=40)
    A = np.hstack([np.ones((40, 1)), X])
    check.value(solution.fit_linear(X, y), np.linalg.solve(A.T @ A, A.T @ y))


@case()
def the_intercept_is_not_forced_to_zero(solution):
    X = np.array([[1.0], [2.0], [3.0]])
    theta = solution.fit_linear(X, np.array([11.0, 11.0, 11.0]))
    check.value(theta, [11.0, 0.0], atol=1e-8)


@case()
def duplicate_columns_still_fit(solution):
    x = np.array([[0.0], [1.0], [2.0], [3.0]])
    X = np.hstack([x, x])
    y = 2.0 + 1.5 * x[:, 0]
    theta = solution.fit_linear(X, y)
    check.finite(theta)
    check.value(theta[0] + X @ theta[1:], y, atol=1e-8)


@case()
def fewer_rows_than_columns_still_fits(solution):
    X = np.array([[1.0, 2.0, 3.0]])
    theta = solution.fit_linear(X, np.array([4.0]))
    check.value(theta[0] + X @ theta[1:], [4.0], atol=1e-8)


@case()
def the_inputs_are_not_changed(solution):
    X = np.array([[0.0], [1.0], [2.0]])
    y = np.array([1.0, 3.0, 5.0])
    solution.fit_linear(X, y)
    check.value(X, [[0], [1], [2]])
    check.value(y, [1, 3, 5])


@case(check_type="shape")
def one_weight_per_feature_plus_the_intercept(solution):
    check.shape(solution.fit_linear(np.zeros((6, 4)) + np.arange(4), np.arange(6.0)), (5,))


@case(check_type="edge")
def a_vector_x_raises(solution):
    check.raises(lambda: solution.fit_linear(np.array([1.0, 2.0, 3.0]), np.array([1.0, 2.0, 3.0])), ValueError)


@case(check_type="edge")
def mismatched_rows_raise(solution):
    check.raises(lambda: solution.fit_linear(np.ones((3, 1)), np.ones(4)), ValueError)
