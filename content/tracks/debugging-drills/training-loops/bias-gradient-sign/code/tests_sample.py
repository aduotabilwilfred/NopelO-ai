import numpy as np
from nopelo_testing import case, check


@case()
def the_bias_moves_toward_the_majority_class(solution):
    X = np.zeros((4, 1)); y = np.array([1.0, 1.0, 1.0, 0.0])
    w, b = solution.train_logistic(X, y, 0.5, 1)
    check.value(bool(b > 0), True)
