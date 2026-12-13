import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.load_balancing_loss(np.array([[0.9, 0.1], [0.6, 0.4]])), 1.5)
