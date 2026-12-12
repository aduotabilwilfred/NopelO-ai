import numpy as np
from nopelo_testing import case, check


@case()
def worked_example(solution):
    check.value(solution.vjp([1, 2], [[1, 2, 3], [4, 5, 6]]), [9, 12, 15])


@case()
def identity_changes_nothing(solution):
    check.value(solution.vjp([3, -1, 2], np.eye(3)), [3, -1, 2])
