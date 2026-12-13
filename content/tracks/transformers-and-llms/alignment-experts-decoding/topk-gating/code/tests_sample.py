import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    e = np.exp([2.0, 1.0]); e = e / e.sum()
    check.value(solution.topk_gate(np.array([[2.0, 1.0, 0.0]]), 2), [[e[0], e[1], 0.0]])
