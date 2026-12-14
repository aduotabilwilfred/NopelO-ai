import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    out = solution.sample_negatives(10, [2, 5, 7], 3, seed=0)
    check.value(len(set(out.tolist())), 3)
    check.value(bool(set(out.tolist()) <= {0, 1, 3, 4, 6, 8, 9}), True)
