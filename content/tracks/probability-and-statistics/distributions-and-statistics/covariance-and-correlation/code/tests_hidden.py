import numpy as np
from nopelo_testing import case, check


@case()
def perfectly_opposite(solution):
    check.value(solution.correlation_matrix([[1, 6], [2, 4], [3, 2]]), [[1, -1], [-1, 1]])


@case()
def ignores_the_units(solution):
    X = np.array([[1.0, 2.0], [2.0, 1.0], [3.0, 4.0], [4.0, 3.0]])
    Y = X * np.array([100.0, 0.01]) + np.array([5.0, -7.0])
    check.value(solution.correlation_matrix(Y), solution.correlation_matrix(X))


@case()
def symmetric_with_ones_on_the_diagonal(solution):
    X = np.random.default_rng(2).normal(size=(30, 4))
    C = solution.correlation_matrix(X)
    check.value(C, C.T, atol=1e-12)
    check.value(np.diag(C), np.ones(4), atol=1e-9)


@case()
def every_entry_is_between_minus_one_and_one(solution):
    X = np.random.default_rng(3).normal(size=(40, 5))
    check.bounded(solution.correlation_matrix(X), -1, 1)


@case()
def input_is_not_changed(solution):
    X = np.array([[1.0, 2.0], [2.0, 1.0], [3.0, 4.0]])
    solution.correlation_matrix(X)
    check.value(X, [[1, 2], [2, 1], [3, 4]])


@case(check_type="shape")
def features_by_features(solution):
    check.shape(solution.correlation_matrix(np.random.default_rng(4).normal(size=(10, 3))), (3, 3))


@case(check_type="edge")
def constant_column_raises(solution):
    check.raises(lambda: solution.correlation_matrix([[1, 5], [2, 5], [3, 5]]), ValueError)


@case(check_type="edge")
def one_sample_raises(solution):
    check.raises(lambda: solution.correlation_matrix([[1.0, 2.0]]), ValueError)


@case(check_type="edge")
def one_dimensional_raises(solution):
    check.raises(lambda: solution.correlation_matrix([1.0, 2.0, 3.0]), ValueError)
