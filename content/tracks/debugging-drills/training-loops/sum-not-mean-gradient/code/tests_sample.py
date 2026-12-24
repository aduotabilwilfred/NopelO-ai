import numpy as np
from nopelo_testing import case, check


@case()
def a_tiny_step(solution):
    X = np.array([[1.0], [2.0]]); y = np.array([1.0, 1.0])
    check.value(solution.sgd_step([0.0], X, y, 0.1), [0.3])
