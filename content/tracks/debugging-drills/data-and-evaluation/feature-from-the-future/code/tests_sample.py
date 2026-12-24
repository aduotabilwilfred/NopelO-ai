import numpy as np
from nopelo_testing import case, check


@case()
def a_small_series(solution):
    check.value(solution.trailing_mean([4, 6, 8, 10], 2), [0.0, 4.0, 5.0, 7.0])
