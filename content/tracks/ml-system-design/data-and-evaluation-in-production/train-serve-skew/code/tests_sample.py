import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.feature_skew([[1, 0], [3, 0]], [[4, 0], [6, 0]]), [3.0, 0.0])
