import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    X = np.array([[0.0], [2.0], [10.0], [12.0]])
    c, labels = solution.kmeans(X, 2, iters=2)
    check.value(c, [[1.0], [11.0]])
    check.value(labels, [0, 0, 1, 1])


@case()
def one_round(solution):
    X = np.array([[0.0], [2.0], [10.0], [12.0]])
    c, labels = solution.kmeans(X, 2, iters=1)
    check.value(c, [[0.0], [8.0]])
    check.value(labels, [0, 0, 1, 1])
