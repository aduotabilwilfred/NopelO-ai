import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_examples(solution):
    check.value(solution.minkowski_distance([0.0, 0.0], [3.0, -4.0], 1), 7.0)
    check.value(solution.minkowski_distance([0.0, 0.0], [3.0, -4.0], np.inf), 4.0)
