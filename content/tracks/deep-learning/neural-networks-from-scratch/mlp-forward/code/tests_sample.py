import numpy as np
from nopelo_testing import case, check


L1 = [(np.array([[1.0, -1.0], [1.0, 1.0]]), np.zeros(2)), (np.array([[1.0], [-2.0]]), np.array([0.5]))]


@case()
def the_worked_example(solution):
    check.value(solution.mlp_forward(np.array([[1.0, 2.0]]), L1), [[1.5]])
