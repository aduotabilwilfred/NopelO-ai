import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.predict_x0(np.array([1.4]), 1, np.array([1.0]), np.array([0.9, 0.64, 0.5])), [1.0])
