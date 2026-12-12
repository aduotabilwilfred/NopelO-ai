import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    out, mean, var = solution.batch_norm(np.array([[1.0], [3.0]]), np.array([2.0]), np.array([1.0]))
    check.value(out, [[-1.0], [3.0]], atol=1e-4)
    check.value(mean, [2.0])
    check.value(var, [1.0])
