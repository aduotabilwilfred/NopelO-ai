import numpy as np
from nopelo_testing import case, check


@case()
def ranks_follow_the_original_order(solution):
    check.value(solution.rank_data(np.array([30.0, 10.0, 20.0])), [3.0, 1.0, 2.0])


@case()
def three_tied_values_share_the_average(solution):
    check.value(solution.rank_data(np.array([5.0, 1.0, 5.0, 5.0, 9.0])), [3.0, 1.0, 3.0, 3.0, 5.0])


@case()
def all_values_equal(solution):
    check.value(solution.rank_data(np.array([7.0, 7.0, 7.0, 7.0])), [2.5, 2.5, 2.5, 2.5])


@case()
def the_smallest_has_rank_one_not_zero(solution):
    check.value(solution.rank_data(np.array([-3.0, -1.0, -2.0])), [1.0, 3.0, 2.0])


@case()
def the_ranks_sum_to_n_times_n_plus_one_over_two(solution):
    x = np.random.default_rng(0).integers(0, 5, size=20).astype(float)
    check.value(solution.rank_data(x).sum(), 20 * 21 / 2)


@case()
def it_is_not_the_sort_order(solution):
    x = np.array([2.0, 3.0, 1.0, 4.0, 0.0])
    check.value(solution.rank_data(x), [3.0, 4.0, 2.0, 5.0, 1.0])


@case()
def a_single_value_has_rank_one(solution):
    check.value(solution.rank_data(np.array([42.0])), [1.0])


@case()
def the_input_is_not_changed(solution):
    x = np.array([3.0, 1.0, 2.0])
    solution.rank_data(x)
    check.value(x, [3, 1, 2])


@case(check_type="edge")
def a_nan_raises(solution):
    check.raises(lambda: solution.rank_data(np.array([1.0, np.nan, 2.0])), ValueError)


@case(check_type="edge")
def a_matrix_raises(solution):
    check.raises(lambda: solution.rank_data(np.arange(4.0).reshape(2, 2)), ValueError)
