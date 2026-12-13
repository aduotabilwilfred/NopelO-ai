import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.project_onto(np.array([3.0, 4.0]), np.array([2.0, 0.0])), [3.0, 0.0])
