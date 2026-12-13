import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.iqr_filter(np.array([1.0, 2.0, 3.0, 4.0, 100.0])), [1.0, 2.0, 3.0, 4.0])
