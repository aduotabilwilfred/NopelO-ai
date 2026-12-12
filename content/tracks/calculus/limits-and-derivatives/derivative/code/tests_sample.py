import numpy as np
from nopelo_testing import case, check


@case()
def square_at_three(solution):
    check.value(solution.derivative(lambda x: x ** 2, 3), 6)


@case()
def exp_at_zero(solution):
    check.value(solution.derivative(np.exp, 0), 1)
