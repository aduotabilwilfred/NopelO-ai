import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    V, pol = solution.value_iteration(np.ones((2, 1, 1)), np.array([[1.0, 2.0]]), 0.5, 3)
    check.value(V, [3.5])
    check.value(pol, [1])
