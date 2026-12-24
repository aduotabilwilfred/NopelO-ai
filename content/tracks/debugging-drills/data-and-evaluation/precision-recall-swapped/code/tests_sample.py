import numpy as np
from nopelo_testing import case, check


@case()
def flag_everything(solution):
    check.value(list(solution.precision_recall([1, 0, 0, 0], [1, 1, 1, 1])), [0.25, 1.0])
