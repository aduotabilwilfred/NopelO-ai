import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.td_zero_update(np.array([1.0, 2.0]), 0, 1.0, 1, 0.5, 0.9, False), [1.9, 2.0])
