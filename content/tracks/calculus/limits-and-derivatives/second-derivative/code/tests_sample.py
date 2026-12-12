import numpy as np
from nopelo_testing import case, check


@case()
def parabola(solution):
    check.value(solution.second_derivative(lambda x: x ** 2, 5), 2)


@case()
def cubic(solution):
    check.value(solution.second_derivative(lambda x: x ** 3, 2), 12)
