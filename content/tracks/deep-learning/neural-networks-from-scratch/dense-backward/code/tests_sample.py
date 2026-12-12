import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    X = np.array([[1.0, 2.0], [3.0, 4.0]]); W = np.array([[3.0], [4.0]]); dout = np.array([[1.0], [2.0]])
    dX, dW, db = solution.dense_backward(X, W, dout)
    check.value(dX, [[3, 4], [6, 8]])
    check.value(dW, [[7], [10]])
    check.value(db, [3])
