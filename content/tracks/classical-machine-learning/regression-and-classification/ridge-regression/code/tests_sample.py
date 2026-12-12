import numpy as np
from nopelo_testing import case, check


@case()
def a_shrunk_slope(solution):
    X = np.array([[-1.0], [0.0], [1.0]])
    check.value(solution.ridge_fit(X, np.array([-2.0, 0.0, 2.0]), 2.0), [0.0, 1.0])


@case()
def alpha_zero_is_least_squares(solution):
    X = np.array([[-1.0], [0.0], [1.0]])
    check.value(solution.ridge_fit(X, np.array([-2.0, 0.0, 2.0]), 0.0), [0.0, 2.0])
