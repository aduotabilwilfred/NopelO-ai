import numpy as np
from nopelo_testing import case, check


@case()
def every_weight_moves_by_lr(solution):
    w, m = solution.lion_step([1.0, 1.0], [0.001, -500.0], [0.0, 0.0], 0.1)
    check.value(w, [0.9, 1.1])
    check.value(m, [0.00001, -5.0])
