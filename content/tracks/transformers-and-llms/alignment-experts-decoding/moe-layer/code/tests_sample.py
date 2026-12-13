import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    X = np.array([[1.0, 0.0]]); W = np.array([[[2.0], [0.0]], [[4.0], [0.0]]])
    check.value(solution.moe_forward(X, np.zeros((1, 2)), W, 2), [[3.0]])
