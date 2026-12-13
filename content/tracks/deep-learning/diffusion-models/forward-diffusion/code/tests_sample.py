import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.q_sample(np.array([1.0]), 1, np.array([0.0]), np.array([0.9, 0.64, 0.5])), [0.8])
