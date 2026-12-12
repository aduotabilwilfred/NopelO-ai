import numpy as np
from nopelo_testing import case, check


@case()
def removable_gap(solution):
    check.value(solution.limit_at(lambda x: (x ** 2 - 1) / (x - 1), 1), 2, rtol=1e-4)


@case()
def jump_has_no_limit(solution):
    check.value(solution.limit_at(lambda x: abs(x) / x, 0) is None, True)
