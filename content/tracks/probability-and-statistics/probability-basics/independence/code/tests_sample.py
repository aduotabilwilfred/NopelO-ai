import numpy as np
from nopelo_testing import case, check


@case()
def independent_table(solution):
    check.value(solution.is_independent([[0.12, 0.18], [0.28, 0.42]]), True)


@case()
def dependent_table(solution):
    check.value(solution.is_independent([[0.4, 0.1], [0.1, 0.4]]), False)
