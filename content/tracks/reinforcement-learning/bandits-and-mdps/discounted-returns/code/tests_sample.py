import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.discounted_returns(np.array([1.0, 0.0, 4.0]), 0.5), [2, 2, 4])
