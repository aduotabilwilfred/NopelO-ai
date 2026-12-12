import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    out = solution.gae_advantages(np.array([1.0, 1.0]), np.array([0.5, 0.5]), 0.0, 1.0, 0.5)
    check.value(out, [1.25, 0.5])
