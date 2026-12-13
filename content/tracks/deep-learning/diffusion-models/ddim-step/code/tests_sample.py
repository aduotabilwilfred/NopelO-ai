import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.ddim_step(np.array([0.8]), 1, np.array([0.0]), np.array([0.9, 0.64])), [np.sqrt(0.9)])
