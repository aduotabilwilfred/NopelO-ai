import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.hash_features(['a'], 4), [1, 0, 0, 0])
