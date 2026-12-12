import numpy as np
from nopelo_testing import case, check


@case()
def uses_the_given_step(solution):
    # Central difference of x^3 at 1 with h = 0.1 is exactly 3.01. A one-sided step gives 3.31.
    check.value(solution.derivative(lambda x: x ** 3, 1, h=0.1), 3.01)


@case()
def sine_at_zero(solution):
    check.value(solution.derivative(np.sin, 0), 1)


@case()
def constant_has_zero_slope(solution):
    check.value(solution.derivative(lambda x: 5.0, 2), 0)


@case()
def falling_part_of_a_parabola(solution):
    check.value(solution.derivative(lambda x: x ** 2, -2), -4)


@case()
def log_at_two(solution):
    check.value(solution.derivative(np.log, 2), 0.5)


@case(check_type="shape")
def returns_one_number(solution):
    check.shape(solution.derivative(lambda x: x, 1), ())
