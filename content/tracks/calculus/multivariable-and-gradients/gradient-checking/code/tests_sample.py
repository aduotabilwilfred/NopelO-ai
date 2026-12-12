import numpy as np
from nopelo_testing import case, check


@case()
def correct_gradient(solution):
    f = lambda v: v[0] ** 2 + v[1] ** 2
    check.bounded(solution.gradient_error(f, lambda v: 2 * v, [1, 2]), 0, 1e-6)


@case()
def missing_a_factor(solution):
    f = lambda v: v[0] ** 2 + v[1] ** 2
    check.value(solution.gradient_error(f, lambda v: np.array([2 * v[0], v[1]]), [1, 2]), 0.27399, rtol=1e-3)
