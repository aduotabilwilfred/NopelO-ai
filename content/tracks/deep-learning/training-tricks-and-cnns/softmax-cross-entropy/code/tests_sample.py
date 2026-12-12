import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    loss, d = solution.softmax_cross_entropy(np.array([[0.0, 0.0]]), np.array([0]))
    check.value(loss, np.log(2))
    check.value(d, [[-0.5, 0.5]])
