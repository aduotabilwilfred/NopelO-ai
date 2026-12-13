import numpy as np
from nopelo_testing import case, check


@case()
def every_column_gets_mean_zero_and_std_one(solution):
    X = np.random.default_rng(0).normal(5, 3, size=(50, 4)) * np.array([1, 10, 100, 0.1])
    out = solution.standardise_columns(X)
    check.value(out.mean(axis=0), np.zeros(4), atol=1e-9)
    check.value(out.std(axis=0), np.ones(4), atol=1e-9)


@case()
def the_columns_not_the_rows_are_standardised(solution):
    X = np.array([[1.0, 100.0], [2.0, 200.0], [3.0, 300.0]])
    out = solution.standardise_columns(X)
    s = np.sqrt(2.0 / 3.0)
    check.value(out[:, 0], [-1 / s, 0.0, 1 / s])
    check.value(out[:, 1], out[:, 0])


@case()
def it_uses_the_population_std(solution):
    out = solution.standardise_columns(np.array([[0.0], [2.0]]))
    check.value(out, [[-1.0], [1.0]])


@case(check_type="edge")
def a_constant_column_becomes_zeros_without_nan(solution):
    out = solution.standardise_columns(np.array([[5.0, 1.0], [5.0, 2.0], [5.0, 3.0]]))
    check.finite(out)
    check.value(out[:, 0], [0.0, 0.0, 0.0])


@case()
def a_single_row_becomes_zeros(solution):
    check.value(solution.standardise_columns(np.array([[3.0, -7.0]])), [[0.0, 0.0]])


@case()
def the_input_is_not_changed(solution):
    X = np.array([[1.0, 2.0], [3.0, 4.0]])
    solution.standardise_columns(X)
    check.value(X, [[1, 2], [3, 4]])


@case(check_type="shape")
def the_shape_is_kept(solution):
    check.shape(solution.standardise_columns(np.random.default_rng(1).normal(size=(7, 3))), (7, 3))


@case(check_type="edge")
def a_vector_raises(solution):
    check.raises(lambda: solution.standardise_columns(np.array([1.0, 2.0, 3.0])), ValueError)


@case(check_type="edge")
def no_rows_raises(solution):
    check.raises(lambda: solution.standardise_columns(np.zeros((0, 3))), ValueError)
