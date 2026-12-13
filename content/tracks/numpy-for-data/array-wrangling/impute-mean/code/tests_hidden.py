import numpy as np
from nopelo_testing import case, check


@case()
def observed_values_are_left_alone(solution):
    X = np.array([[1.0, 2.0], [3.0, 4.0]])
    check.value(solution.impute_mean(X), X)


@case()
def the_mean_ignores_the_missing_entries(solution):
    X = np.array([[10.0], [np.nan], [20.0], [np.nan]])
    check.value(solution.impute_mean(X), [[10.0], [15.0], [20.0], [15.0]])


@case()
def each_column_uses_its_own_mean(solution):
    X = np.array([[np.nan, 100.0], [2.0, np.nan], [4.0, 300.0]])
    check.value(solution.impute_mean(X), [[3.0, 100.0], [2.0, 200.0], [4.0, 300.0]])


@case()
def the_mean_is_down_the_column_not_along_the_row(solution):
    X = np.array([[1.0, 5.0, np.nan], [9.0, 7.0, 3.0]])
    check.value(solution.impute_mean(X)[0, 2], 3.0)


@case()
def the_mean_not_the_median_fills_the_gap(solution):
    X = np.array([[1.0], [2.0], [9.0], [np.nan]])
    check.value(solution.impute_mean(X)[3, 0], 4.0)


@case(check_type="edge")
def an_all_missing_column_is_filled_with_zero(solution):
    X = np.array([[np.nan, 1.0], [np.nan, 3.0]])
    out = solution.impute_mean(X)
    check.finite(out)
    check.value(out, [[0.0, 1.0], [0.0, 3.0]])


@case()
def the_result_has_no_nan_and_the_same_shape(solution):
    X = np.random.default_rng(0).normal(size=(6, 4)); X[np.random.default_rng(1).random(X.shape) < 0.3] = np.nan
    out = solution.impute_mean(X)
    check.shape(out, (6, 4))
    check.finite(out)


@case()
def the_input_is_not_changed(solution):
    X = np.array([[1.0, np.nan], [3.0, 4.0]])
    solution.impute_mean(X)
    check.value(bool(np.isnan(X[0, 1])), True)


@case(check_type="edge")
def a_vector_raises(solution):
    check.raises(lambda: solution.impute_mean(np.array([1.0, np.nan, 3.0])), ValueError)
