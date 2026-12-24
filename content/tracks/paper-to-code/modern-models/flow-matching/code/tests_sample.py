import numpy as np
from nopelo_testing import case, check


@case()
def halfway_along_the_line(solution):
    xt, v = solution.flow_matching_pair([[0.0, 2.0]], [[4.0, 4.0]], [0.5])
    check.value(xt, [[2.0, 3.0]])
    check.value(v, [[4.0, 2.0]])


@case()
def constant_velocity_moves_by_its_length(solution):
    check.value(solution.euler_sample(lambda x, t: np.full_like(x, 3.0), np.zeros((2, 1)), 4), [[3.0], [3.0]])
