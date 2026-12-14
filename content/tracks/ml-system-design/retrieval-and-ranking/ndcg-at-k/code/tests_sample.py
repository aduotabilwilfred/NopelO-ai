import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    d = 1 / np.log2([2, 3, 4])
    want = (3 * d[0] + 2 * d[1]) / (3 * d[0] + 2 * d[1] + 1 * d[2])
    check.value(solution.ndcg_at_k([3, 2, 0, 1], 3), want)
