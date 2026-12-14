import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.expected_calibration_error([.1, .2, .8, .9, .7], [0, 0, 1, 1, 0], 2), 0.14)
