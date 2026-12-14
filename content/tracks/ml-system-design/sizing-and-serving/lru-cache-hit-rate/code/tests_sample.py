import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    check.value(solution.lru_hit_rate([1, 2, 1, 3, 2, 1], 2), 1 / 6)
    check.value(solution.lru_hit_rate([1, 2, 1, 3, 2, 1], 3), 0.5)
