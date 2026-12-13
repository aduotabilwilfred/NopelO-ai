import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    out = solution.ddpm_step(np.array([1.8]), 0, np.array([0.0]), np.array([1.0]), np.array([0.19, 0.2]))
    check.value(out, [2.0])
