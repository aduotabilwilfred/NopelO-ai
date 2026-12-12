import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    X = np.array([[1.0, -2.0]]); W = np.array([[1.0, 2.0], [3.0, -1.0]]); b = np.array([1.0, 0.0])
    check.value(solution.dense_forward(X, W, b, "relu"), [[0.0, 4.0]])
    check.value(solution.dense_forward(X, W, b, "identity"), [[-4.0, 4.0]])
