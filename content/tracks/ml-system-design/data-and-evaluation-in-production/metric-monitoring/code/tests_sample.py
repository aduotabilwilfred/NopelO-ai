import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.ewma_alert([10, 10, 11, 10, 15], 0.5, 3), 4)
