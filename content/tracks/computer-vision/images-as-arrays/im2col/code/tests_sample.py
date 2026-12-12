import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    x = np.arange(9.0).reshape(1, 3, 3)
    check.value(solution.im2col(x, 2), [[0, 1, 3, 4], [1, 2, 4, 5], [3, 4, 6, 7], [4, 5, 7, 8]])
