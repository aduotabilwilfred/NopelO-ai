import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.iou(np.array([[0.0, 0, 2, 2]]), np.array([[1.0, 1, 3, 3]])), [[1 / 7]])
