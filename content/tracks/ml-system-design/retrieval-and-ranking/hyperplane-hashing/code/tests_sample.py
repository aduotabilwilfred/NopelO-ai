import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.hash_codes([[2, -1], [-1, 3], [1, 1]], [[1, 0], [0, 1]]), [1, 2, 3])
