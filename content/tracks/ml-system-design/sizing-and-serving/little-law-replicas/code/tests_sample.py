import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.replicas_needed(200, 0.05, 4, 0.5), 5)
