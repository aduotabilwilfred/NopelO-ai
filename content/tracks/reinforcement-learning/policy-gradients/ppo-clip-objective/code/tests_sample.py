import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.ppo_clip_objective(np.log([1.5]), np.zeros(1), np.array([2.0]), 0.2), 2.4)
