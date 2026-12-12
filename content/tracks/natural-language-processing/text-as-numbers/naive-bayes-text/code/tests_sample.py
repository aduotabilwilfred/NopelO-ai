import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    X = np.array([[3.0, 0.0], [1.0, 4.0]]); y = np.array([0, 1])
    check.value(solution.multinomial_nb_predict(X, y, np.array([[1.0, 0.0], [0.0, 1.0]])), [0, 1])
