import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.cost_per_1k(2.5, 1, 20, 0.5), 2.5 / 36)
