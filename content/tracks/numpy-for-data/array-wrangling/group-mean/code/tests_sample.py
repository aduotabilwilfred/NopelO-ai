import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.group_mean(np.array([1.0, 3.0, 5.0, 7.0]), np.array([0, 0, 1, 1]), 3), [2.0, 6.0, 0.0])
