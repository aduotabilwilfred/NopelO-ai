import numpy as np
from nopelo_testing import case, check


@case()
def one_step_by_hand(solution):
    theta = solution.train_logistic(np.array([[1.0]]), np.array([1.0]), steps=1, lr=1.0)
    check.value(theta, [0.5, 0.5])


@case()
def separates_a_simple_line_of_points(solution):
    X = np.array([[0.0], [1.0], [2.0], [3.0]])
    theta = solution.train_logistic(X, np.array([0.0, 0.0, 1.0, 1.0]))
    check.value((theta[0] + X @ theta[1:] > 0).astype(int), [0, 0, 1, 1])
