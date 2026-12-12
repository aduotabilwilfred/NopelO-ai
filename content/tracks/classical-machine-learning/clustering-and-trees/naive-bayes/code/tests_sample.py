import numpy as np
from nopelo_testing import case, check


@case()
def two_clusters(solution):
    X = np.array([[0.0], [0.2], [2.0], [2.2]])
    y = np.array([0, 0, 1, 1])
    check.value(solution.gaussian_nb_predict(X, y, np.array([[0.1], [1.9]])), [0, 1])
