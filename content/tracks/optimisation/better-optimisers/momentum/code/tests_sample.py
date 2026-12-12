import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.momentum_descent(lambda x: 2 * x, 1.0, 0.1, 0.5, 2), 0.54)


@case()
def zero_beta_is_plain_descent(solution):
    check.value(solution.momentum_descent(lambda x: 2 * x, 3.0, 0.1, 0.0, 2), 1.92)
