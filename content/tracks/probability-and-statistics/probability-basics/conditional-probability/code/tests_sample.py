import numpy as np
from nopelo_testing import case, check


@case()
def given_b_zero(solution):
    check.value(solution.conditional_probability([[30, 10], [20, 40]], 0, 0), 0.6)


@case()
def given_b_one(solution):
    check.value(solution.conditional_probability([[30, 10], [20, 40]], 0, 1), 0.2)
