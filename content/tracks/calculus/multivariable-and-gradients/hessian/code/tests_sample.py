import numpy as np
from nopelo_testing import case, check


@case()
def quadratic(solution):
    f = lambda v: v[0] ** 2 + 3 * v[0] * v[1] + 2 * v[1] ** 2
    check.value(solution.hessian(f, [1, 1]), [[2, 3], [3, 4]], atol=1e-5)


@case()
def mixed_term_only(solution):
    check.value(solution.hessian(lambda v: v[0] * v[1], [2, 5]), [[0, 1], [1, 0]], atol=1e-5)
