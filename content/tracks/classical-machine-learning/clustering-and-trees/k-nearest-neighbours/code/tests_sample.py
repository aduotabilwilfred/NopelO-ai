import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    X = np.array([[1.0], [2.0], [6.0], [7.0], [8.0]])
    y = np.array([0, 0, 1, 1, 1])
    check.value(solution.knn_predict(X, y, np.array([[4.0]]), 3), [0])
    check.value(solution.knn_predict(X, y, np.array([[7.5]]), 3), [1])
