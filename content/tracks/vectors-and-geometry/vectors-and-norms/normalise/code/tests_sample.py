import numpy as np
from nopelo_testing import case, check



@case()
def three_four_five(solution):
    check.value(solution.normalise([3, 4]), [0.6, 0.8])


@case()
def along_one_axis(solution):
    check.value(solution.normalise([0, 2]), [0.0, 1.0])
