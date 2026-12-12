import numpy as np
from nopelo_testing import case, check


@case()
def along_an_axis(solution):
    check.value(solution.project([2, 3], [4, 0]), [2, 0])


@case()
def b_already_along_a(solution):
    check.value(solution.project([2, 4], [1, 2]), [2, 4])
