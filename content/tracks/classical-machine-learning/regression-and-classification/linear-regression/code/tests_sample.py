import numpy as np
from nopelo_testing import case, check


@case()
def a_perfect_line(solution):
    X = np.array([[0.0], [1.0], [2.0]])
    check.value(solution.fit_linear(X, np.array([1.0, 3.0, 5.0])), [1.0, 2.0])


@case()
def two_features(solution):
    X = np.array([[1.0, 0.0], [0.0, 1.0], [1.0, 1.0], [2.0, 1.0]])
    y = 1.0 + 2.0 * X[:, 0] - 3.0 * X[:, 1]
    check.value(solution.fit_linear(X, y), [1.0, 2.0, -3.0])
