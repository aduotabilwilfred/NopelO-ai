import numpy as np
from nopelo_testing import case, check


@case()
def uses_the_given_step(solution):
    # (1.5^4 - 2 + 0.5^4) / 0.25 = 12.5 for x^4 at x = 1 with h = 0.5.
    check.value(solution.second_derivative(lambda x: x ** 4, 1, h=0.5), 12.5)


@case()
def sine_bends_down(solution):
    check.value(solution.second_derivative(np.sin, 1), -np.sin(1), rtol=1e-4)


@case()
def straight_line_has_no_bend(solution):
    check.value(solution.second_derivative(lambda x: 2 * x + 1, 3), 0, atol=1e-6)


@case()
def exp_is_its_own_second_derivative(solution):
    check.value(solution.second_derivative(np.exp, 0), 1, rtol=1e-4)


@case()
def negative_bend(solution):
    check.value(solution.second_derivative(lambda x: -3 * x ** 2, 1), -6)


@case(check_type="shape")
def returns_one_number(solution):
    check.shape(solution.second_derivative(lambda x: x ** 2, 1), ())
