import numpy as np
from nopelo_testing import case, check


@case()
def a_low_outlier_is_removed_too(solution):
    check.value(solution.iqr_filter(np.array([-100.0, 1, 2, 3, 4, 5, 6, 7, 8, 9])), [1, 2, 3, 4, 5, 6, 7, 8, 9])


@case()
def the_original_order_is_kept(solution):
    x = np.array([9.0, 1, 7, 100, 3, 5, 2, 8, 4, 6])
    check.value(solution.iqr_filter(x), [9, 1, 7, 3, 5, 2, 8, 4, 6])


@case()
def the_multiplier_is_one_and_a_half(solution):
    x = np.array([1.0, 2, 3, 4, 5, 6, 7, 8, 9, 20])
    check.value(solution.iqr_filter(x), [1, 2, 3, 4, 5, 6, 7, 8, 9])


@case()
def values_on_the_fence_are_kept(solution):
    check.value(solution.iqr_filter(np.array([2.0, 2.0, 2.0, 2.0, 2.0])), [2, 2, 2, 2, 2])
    x = np.array([0.0, 1, 2, 3, 4, 5, 6, 7, 8, 8.0])
    check.value(solution.iqr_filter(np.array([3.0, 3.0, 3.0, 3.0, 5.0, 5.0, 5.0, 5.0])), [3, 3, 3, 3, 5, 5, 5, 5])


@case()
def nothing_is_removed_from_well_behaved_data(solution):
    x = np.linspace(0, 1, 11)
    check.value(solution.iqr_filter(x), x)


@case()
def a_zero_iqr_removes_everything_that_differs(solution):
    check.value(solution.iqr_filter(np.array([0.0, 10, 10, 10, 10, 20])), [10, 10, 10, 10])


@case()
def the_input_is_not_changed(solution):
    x = np.array([1.0, 2.0, 3.0, 4.0, 100.0])
    solution.iqr_filter(x)
    check.value(x, [1, 2, 3, 4, 100])


@case(check_type="edge")
def a_nan_raises(solution):
    check.raises(lambda: solution.iqr_filter(np.array([1.0, np.nan, 3.0])), ValueError)


@case(check_type="edge")
def a_matrix_raises(solution):
    check.raises(lambda: solution.iqr_filter(np.arange(6.0).reshape(2, 3)), ValueError)
