import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.gram_schmidt(np.array([[3.0, 0.0], [1.0, 2.0]])), [[1.0, 0.0], [0.0, 1.0]])
