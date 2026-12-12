import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.bias_variance(np.array([[1.0], [3.0]]), np.array([4.0])), [4.0, 1.0, 5.0])
