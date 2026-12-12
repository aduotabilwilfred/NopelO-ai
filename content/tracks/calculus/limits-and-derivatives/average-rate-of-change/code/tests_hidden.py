import numpy as np
from nopelo_testing import case, check


@case()
def order_does_not_matter(solution):
    check.value(solution.average_rate(lambda x: x ** 2, 3, 1), 4)


@case()
def falling_function_is_negative(solution):
    check.value(solution.average_rate(lambda x: -3 * x, 0, 2), -3)


@case()
def returns_to_the_start(solution):
    check.value(solution.average_rate(np.sin, 0, np.pi), 0, atol=1e-9)


@case()
def small_step(solution):
    check.value(solution.average_rate(lambda x: x ** 3, 1, 1.001), 3.003001, rtol=1e-6)


@case(check_type="shape")
def returns_one_number(solution):
    check.shape(solution.average_rate(lambda x: x, 0, 1), ())


@case(check_type="edge")
def same_point_raises(solution):
    check.raises(lambda: solution.average_rate(lambda x: x, 2, 2), ValueError)
