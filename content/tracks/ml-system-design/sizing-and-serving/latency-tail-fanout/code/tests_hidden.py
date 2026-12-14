import numpy as np
from nopelo_testing import case, check


@case()
def fanout_one_is_just_p(solution):
    check.value(solution.slow_fraction([1, 2, 3, 4], 2, 1), 0.5)


@case()
def matches_a_reference(solution):
    lat = np.random.default_rng(0).gamma(2.0, 20.0, size=500)
    p = np.mean(lat > 90)
    check.value(solution.slow_fraction(lat, 90, 20), 1 - (1 - p) ** 20)


@case()
def not_a_simple_multiple(solution):
    lat = [1] * 99 + [500]
    check.value(solution.slow_fraction(lat, 100, 100), 1 - 0.99 ** 100)


@case()
def a_value_equal_to_the_threshold_is_not_slow(solution):
    check.value(solution.slow_fraction([100, 100, 100, 100], 100, 3), 0.0)


@case()
def all_slow_gives_one(solution):
    check.value(solution.slow_fraction([5, 6, 7], 1, 4), 1.0)


@case()
def more_fanout_never_lowers_it(solution):
    lat = np.random.default_rng(1).exponential(30, size=300)
    vals = [solution.slow_fraction(lat, 80, n) for n in (1, 2, 5, 20)]
    check.value(bool(np.all(np.diff(vals) >= 0)), True)


@case(check_type="edge")
def never_above_one(solution):
    check.bounded(solution.slow_fraction([1, 1000], 10, 500), 0.0, 1.0)


@case(check_type="edge")
def an_empty_list_raises(solution):
    check.raises(lambda: solution.slow_fraction([], 10, 3), ValueError)


@case(check_type="edge")
def fanout_zero_raises(solution):
    check.raises(lambda: solution.slow_fraction([1, 2], 1, 0), ValueError)


@case(check_type="edge")
def a_matrix_raises(solution):
    check.raises(lambda: solution.slow_fraction([[1, 2], [3, 4]], 1, 2), ValueError)
