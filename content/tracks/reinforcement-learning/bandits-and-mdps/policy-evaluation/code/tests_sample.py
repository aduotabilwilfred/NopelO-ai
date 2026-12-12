import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.evaluate_policy(np.array([[0.0, 1.0], [0.0, 1.0]]), np.array([0.0, 1.0]), 0.5), [1, 2])
