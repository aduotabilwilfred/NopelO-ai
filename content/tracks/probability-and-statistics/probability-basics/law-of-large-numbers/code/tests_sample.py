import numpy as np
from nopelo_testing import case, check


@case()
def one_to_four(solution):
    check.value(solution.running_mean([1, 2, 3, 4]), [1, 1.5, 2, 2.5])


@case()
def with_a_zero(solution):
    check.value(solution.running_mean([4, 2, 6, 0]), [4, 3, 4, 3])
