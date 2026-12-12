import numpy as np
from nopelo_testing import case, check


@case()
def quadratic(solution):
    check.value(solution.poly_derivative([5, 3, 2]), [3, 4])


@case()
def constant(solution):
    check.value(solution.poly_derivative([7]), [0])
