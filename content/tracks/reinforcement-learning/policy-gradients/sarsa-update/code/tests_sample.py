import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    Q = np.array([[0.5, 0.0], [1.0, 3.0]])
    out = solution.sarsa_update(Q, 0, 0, 0.0, 1, 0, 0.5, 1.0, False)
    check.value(out, [[0.75, 0.0], [1.0, 3.0]])
