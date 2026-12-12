import numpy as np
from nopelo_testing import case, check


@case()
def parabola(solution):
    check.value(solution.average_rate(lambda x: x ** 2, 1, 3), 4)


@case()
def straight_line(solution):
    check.value(solution.average_rate(lambda x: 2 * x + 1, 0, 5), 2)
