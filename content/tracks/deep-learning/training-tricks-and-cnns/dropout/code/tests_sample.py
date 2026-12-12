import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    out, mask = solution.dropout_forward(np.array([2.0, 4.0, 6.0, 8.0]), 0.5, np.array([0.9, 0.1, 0.6, 0.3]))
    check.value(out, [4, 0, 12, 0])
    check.value(mask, [1, 0, 1, 0])
