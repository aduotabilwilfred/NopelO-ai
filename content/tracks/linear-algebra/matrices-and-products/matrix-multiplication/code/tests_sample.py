import numpy as np
from nopelo_testing import case, check


@case()
def square_matrices(solution):
    check.value(solution.matmul([[1, 2], [3, 4]], [[0, 1], [1, 0]]), [[2, 1], [4, 3]])


@case()
def row_times_column(solution):
    check.value(solution.matmul([[1, 2, 3]], [[4], [5], [6]]), [[32]])
