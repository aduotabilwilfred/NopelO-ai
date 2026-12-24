import numpy as np
from nopelo_testing import case, check


@case()
def two_steps_match_the_formula(solution):
    X = np.array([[1.0, 2.0], [3.0, 1.0], [2.0, 2.0]]); y = np.array([1.0, 2.0, 3.0])
    w = np.zeros(2)
    for _ in range(2):
        w = w - 0.05 * (2 / 3) * X.T @ (X @ w - y)
    check.value(solution.train_linear(X, y, 0.05, 2), w)
