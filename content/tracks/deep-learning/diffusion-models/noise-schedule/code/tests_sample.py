import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.noise_schedule(3, 0.1, 0.3), [0.9, 0.72, 0.504])
