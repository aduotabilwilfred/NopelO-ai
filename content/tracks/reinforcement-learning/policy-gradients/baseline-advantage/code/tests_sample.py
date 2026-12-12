import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    out = solution.baseline_gradient(np.zeros(2), np.array([0, 1]), np.array([3.0, 1.0]), 2.0)
    check.value(out, [0.5, -0.5])
