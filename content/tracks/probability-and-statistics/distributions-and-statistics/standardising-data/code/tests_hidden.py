import numpy as np
from nopelo_testing import case, check


@case()
def every_column_has_mean_zero_and_std_one(solution):
    X = np.random.default_rng(1).normal(5, 3, size=(50, 4)) * np.array([1, 10, 100, 0.1])
    Z = solution.standardise(X)
    check.value(Z.mean(axis=0), np.zeros(4), atol=1e-9)
    check.value(Z.std(axis=0), np.ones(4), atol=1e-9)


@case()
def the_classic_eight_numbers(solution):
    col = np.array([[2], [4], [4], [4], [5], [5], [7], [9]])
    check.value(solution.standardise(col).ravel(), [-1.5, -0.5, -0.5, -0.5, 0, 0, 1, 2])


@case()
def constant_column_becomes_zero(solution):
    out = solution.standardise([[1, 7], [2, 7], [3, 7]])
    check.finite(out)
    check.value(out[:, 1], [0, 0, 0])


@case()
def input_is_not_changed(solution):
    X = np.array([[1.0, 2.0], [3.0, 4.0], [5.0, 9.0]])
    solution.standardise(X)
    check.value(X, [[1, 2], [3, 4], [5, 9]])


@case(check_type="shape")
def same_shape_as_the_input(solution):
    check.shape(solution.standardise(np.ones((7, 3))), (7, 3))


@case(check_type="edge")
def one_dimensional_raises(solution):
    check.raises(lambda: solution.standardise([1.0, 2.0, 3.0]), ValueError)


@case(check_type="edge")
def no_rows_raises(solution):
    check.raises(lambda: solution.standardise(np.zeros((0, 3))), ValueError)
