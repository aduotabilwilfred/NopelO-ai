import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    img = np.arange(1.0, 10.0).reshape(3, 3)
    check.value(solution.conv2d(img, np.array([[1.0, 2.0], [0.0, 0.0]])), [[5, 8], [14, 17]])
