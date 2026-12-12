import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    out = solution.swiglu_ffn(np.array([[1.0]]), np.array([[2.0]]), np.array([[3.0]]), np.array([[1.0]]))
    check.value(out, [[3 * 2 / (1 + np.exp(-2.0))]])
