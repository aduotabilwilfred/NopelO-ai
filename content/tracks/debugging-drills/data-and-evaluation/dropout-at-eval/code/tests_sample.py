import numpy as np
from nopelo_testing import case, check


@case()
def evaluation_changes_nothing(solution):
    x = np.array([1.0, 2.0, 3.0])
    check.value(solution.dropout(x, 0.5, False, 0), x)
