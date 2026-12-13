import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.angle_between(np.array([1.0, 0.0]), np.array([0.0, 1.0])), np.pi / 2)
