import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    sizes, waits = solution.batch_wait_stats([0, 1, 2, 10, 11], 3, 5)
    check.value(sizes, [3, 2])
    check.value(waits, [2, 1, 0, 5, 4])
