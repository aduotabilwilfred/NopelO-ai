import numpy as np
from nopelo_testing import case, check


@case()
def at_zero(solution):
    check.value(solution.sigmoid_grad(0), 0.25)


@case()
def at_two(solution):
    check.value(solution.sigmoid_grad(2), 0.10499358540350652)
