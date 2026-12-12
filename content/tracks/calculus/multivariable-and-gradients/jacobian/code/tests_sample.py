import numpy as np
from nopelo_testing import case, check


@case()
def two_by_two(solution):
    f = lambda v: np.array([v[0] * v[1], v[0] + v[1] ** 2])
    check.value(solution.jacobian(f, [2, 3]), [[3, 2], [1, 6]])


@case()
def linear_map_gives_its_matrix(solution):
    A = np.array([[1.0, 2.0, 3.0], [4.0, 5.0, 6.0]])
    check.value(solution.jacobian(lambda v: A @ v, [0.3, -1.0, 2.0]), A)
