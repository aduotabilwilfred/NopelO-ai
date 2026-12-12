import numpy as np
from nopelo_testing import case, check


@case()
def the_first_step(solution):
    p, m, v = solution.adam_step(np.array([1.0]), np.array([2.0]), np.zeros(1), np.zeros(1), 1, lr=0.1)
    check.value(p, [0.9], atol=1e-6)
    check.value(m, [0.2])
    check.value(v, [0.004])
