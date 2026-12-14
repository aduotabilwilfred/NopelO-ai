import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.in_batch_softmax_loss(np.eye(2), np.eye(2)), -np.log(np.e / (np.e + 1)))
