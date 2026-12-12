import numpy as np
from nopelo_testing import case, check


@case()
def looks_up_rows_in_order(solution):
    E = np.array([[1.0, 0.0], [0.0, 1.0], [2.0, 3.0]])
    check.value(solution.embed([2, 0], E), [[2.0, 3.0], [1.0, 0.0]])


@case()
def a_repeated_token(solution):
    E = np.array([[1.0, 0.0], [0.0, 1.0], [2.0, 3.0]])
    check.value(solution.embed([2, 2, 1], E), [[2, 3], [2, 3], [0, 1]])
