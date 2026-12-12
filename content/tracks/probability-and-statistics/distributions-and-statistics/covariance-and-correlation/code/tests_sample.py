import numpy as np
from nopelo_testing import case, check


@case()
def perfectly_together(solution):
    check.value(solution.correlation_matrix([[1, 2], [2, 4], [3, 6]]), [[1, 1], [1, 1]])


@case()
def the_worked_example(solution):
    check.value(solution.correlation_matrix([[1, 2], [2, 1], [3, 4], [4, 3]]), [[1, 0.6], [0.6, 1]])
