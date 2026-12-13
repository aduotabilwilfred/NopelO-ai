import numpy as np
from nopelo_testing import case, check


@case()
def the_rows_do_not_need_to_be_sorted(solution):
    v = np.array([10.0, 1.0, 20.0, 3.0, 30.0]); g = np.array([1, 0, 1, 0, 1])
    check.value(solution.group_mean(v, g, 2), [2.0, 20.0])


@case()
def matches_a_loop_over_the_groups(solution):
    rng = np.random.default_rng(0)
    v = rng.normal(size=40); g = rng.integers(0, 5, size=40)
    exp = [v[g == k].mean() if (g == k).any() else 0.0 for k in range(5)]
    check.value(solution.group_mean(v, g, 5), exp)


@case(check_type="edge")
def an_empty_group_gives_zero_not_nan(solution):
    out = solution.group_mean(np.array([4.0, 6.0]), np.array([2, 2]), 4)
    check.finite(out)
    check.value(out, [0.0, 0.0, 5.0, 0.0])


@case()
def a_group_of_one_row_is_that_row(solution):
    check.value(solution.group_mean(np.array([7.5, 1.0, 1.0]), np.array([0, 1, 1]), 2), [7.5, 1.0])


@case()
def it_is_the_mean_not_the_sum(solution):
    check.value(solution.group_mean(np.array([2.0, 2.0, 2.0, 2.0]), np.array([0, 0, 0, 0]), 1), [2.0])


@case()
def negative_values_average_correctly(solution):
    check.value(solution.group_mean(np.array([-4.0, 2.0, -1.0]), np.array([0, 0, 1]), 2), [-1.0, -1.0])


@case(check_type="shape")
def one_entry_per_group(solution):
    check.shape(solution.group_mean(np.array([1.0]), np.array([0]), 6), (6,))


@case(check_type="edge")
def a_group_number_that_is_too_large_raises(solution):
    check.raises(lambda: solution.group_mean(np.array([1.0, 2.0]), np.array([0, 3]), 3), ValueError)


@case(check_type="edge")
def lengths_that_differ_raise(solution):
    check.raises(lambda: solution.group_mean(np.array([1.0, 2.0, 3.0]), np.array([0, 1]), 2), ValueError)
