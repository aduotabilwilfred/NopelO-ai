import numpy as np
from nopelo_testing import case, check


@case()
def cubic_with_gaps(solution):
    check.value(solution.poly_derivative([0, 0, 0, 1]), [0, 0, 3])


@case()
def every_power_is_used(solution):
    check.value(solution.poly_derivative([1, 2, 3, 4]), [2, 6, 12])


@case()
def straight_line(solution):
    check.value(solution.poly_derivative([2, -3]), [-3])


@case()
def input_is_not_changed(solution):
    c = np.array([1.0, 2.0, 3.0])
    solution.poly_derivative(c)
    check.value(c, [1, 2, 3])


@case(check_type="shape")
def one_shorter(solution):
    check.shape(solution.poly_derivative(np.ones(6)), (5,))


@case(check_type="edge")
def empty_raises(solution):
    check.raises(lambda: solution.poly_derivative([]), ValueError)


@case(check_type="edge")
def table_raises(solution):
    check.raises(lambda: solution.poly_derivative([[1, 2], [3, 4]]), ValueError)
