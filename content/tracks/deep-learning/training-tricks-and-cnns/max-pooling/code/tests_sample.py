import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    x = np.array([[1.0, 3.0, 2.0, 0.0], [4.0, 2.0, 1.0, 1.0], [0.0, 0.0, 5.0, 6.0], [1.0, 2.0, 7.0, 8.0]])
    check.value(solution.max_pool2d(x, 2), [[4, 2], [2, 8]])
