import numpy as np
from nopelo_testing import case, check


@case()
def bowl(solution):
    check.value(solution.gradient(lambda v: v[0] ** 2 + v[1] ** 2, [1, 2]), [2, 4])


@case()
def product_of_three(solution):
    check.value(solution.gradient(lambda v: v[0] * v[1] * v[2], [1, 2, 3]), [6, 3, 2])
