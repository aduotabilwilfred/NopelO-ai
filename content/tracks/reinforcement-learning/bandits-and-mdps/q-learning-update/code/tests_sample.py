import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    Q = np.array([[0.0, 0.0], [0.0, 4.0]])
    check.value(solution.q_learning_update(Q, 0, 1, 1.0, 1, 0.5, 0.9, False), [[0.0, 2.3], [0.0, 4.0]])
