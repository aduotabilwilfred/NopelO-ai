import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.tf_idf(np.array([[2.0, 0.0], [1.0, 1.0]])), [[1.0, 0.0], [0.5, 0.5 * (np.log(1.5) + 1)]])
