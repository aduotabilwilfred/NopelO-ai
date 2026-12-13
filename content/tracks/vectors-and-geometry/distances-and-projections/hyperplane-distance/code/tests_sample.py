import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.signed_distance(np.array([[0.0, 0.0], [3.0, 4.0]]), np.array([3.0, 4.0]), -5.0), [-1.0, 4.0])
