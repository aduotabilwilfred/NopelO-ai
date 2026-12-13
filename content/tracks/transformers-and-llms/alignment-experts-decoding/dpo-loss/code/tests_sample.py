import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.dpo_loss(np.array([2.0]), np.array([0.0]), np.array([0.0]), np.array([0.0]), 1.0), np.log(1 + np.exp(-2.0)))
