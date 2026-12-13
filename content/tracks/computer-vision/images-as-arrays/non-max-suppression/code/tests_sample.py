import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    boxes = np.array([[0.0, 0, 10, 10], [1, 1, 11, 11], [20, 20, 30, 30]])
    check.value(solution.non_max_suppression(boxes, np.array([0.9, 0.8, 0.7]), 0.5), [0, 2])
