import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.standardise_columns(np.array([[1.0, 10.0], [3.0, 10.0]])), [[-1.0, 0.0], [1.0, 0.0]])
