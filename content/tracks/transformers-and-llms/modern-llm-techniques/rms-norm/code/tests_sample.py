import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.rms_norm(np.array([[3.0, 4.0]]), np.ones(2)), [[3 / np.sqrt(12.5), 4 / np.sqrt(12.5)]], atol=1e-5)
