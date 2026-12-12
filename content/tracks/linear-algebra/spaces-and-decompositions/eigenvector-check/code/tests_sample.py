import numpy as np
from nopelo_testing import case, check


@case()
def a_real_eigenvector(solution):
    check.value(float(solution.is_eigenvector([[2, 1], [1, 2]], [1, 1], 3)), 1.0)


@case()
def wrong_eigenvalue(solution):
    check.value(float(solution.is_eigenvector([[2, 1], [1, 2]], [1, 1], 2)), 0.0)
