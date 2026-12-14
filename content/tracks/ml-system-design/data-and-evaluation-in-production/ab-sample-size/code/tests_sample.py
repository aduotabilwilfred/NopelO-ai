import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.sample_size_per_arm(0.10, 0.02), 3834)
