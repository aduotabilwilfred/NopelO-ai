import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.top_k([0.2, 0.9, 0.4, 0.9, 0.1], 3), [1, 3, 2])
