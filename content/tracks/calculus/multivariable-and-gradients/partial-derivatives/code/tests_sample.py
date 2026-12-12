import numpy as np
from nopelo_testing import case, check


@case()
def along_x(solution):
    check.value(solution.partial(lambda v: v[0] ** 2 * v[1], [2, 3], 0), 12)


@case()
def along_y(solution):
    check.value(solution.partial(lambda v: v[0] ** 2 * v[1], [2, 3], 1), 4)
