import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.reinforce_gradient(np.zeros(2), np.array([0]), np.array([2.0])), [1.0, -1.0])
