import numpy as np
from nopelo_testing import case, check


@case()
def a_quarter_turn(solution):
    out = solution.rope(np.array([[1.0, 0.0], [0.0, 1.0]]), np.array([np.pi / 2, np.pi / 2]))
    check.value(out, [[0, 1], [-1, 0]], atol=1e-9)
