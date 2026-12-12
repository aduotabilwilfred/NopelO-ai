import numpy as np
from nopelo_testing import case, check


@case()
def exactly_at_delta(solution):
    check.value(solution.huber_loss([0.0], [1.0]), 0.5)


@case()
def a_wider_delta(solution):
    check.value(solution.huber_loss([0.0, 0.0], [1.5, 4.0], delta=2.0), (1.125 + 6.0) / 2)


@case()
def it_is_the_same_whichever_way_the_error_points(solution):
    check.value(solution.huber_loss([0, 0], [3, -3]), solution.huber_loss([3, -3], [0, 0]))


@case()
def multi_dimensional_input(solution):
    check.value(solution.huber_loss([[0.0, 0.0], [0.0, 0.0]], [[0.5, 3.0], [0.5, 3.0]]), 1.3125)


@case()
def a_huge_outlier_grows_only_linearly(solution):
    check.value(solution.huber_loss([0.0], [1000.0]), 999.5)


@case(check_type="shape")
def returns_one_number(solution):
    check.shape(solution.huber_loss([1.0, 2.0], [2.0, 4.0]), ())


@case(check_type="edge")
def shape_mismatch_raises(solution):
    check.raises(lambda: solution.huber_loss([1.0, 2.0], [1.0]), ValueError)


@case(check_type="edge")
def empty_input_raises(solution):
    check.raises(lambda: solution.huber_loss([], []), ValueError)


@case(check_type="edge")
def zero_delta_raises(solution):
    check.raises(lambda: solution.huber_loss([1.0], [2.0], delta=0), ValueError)
