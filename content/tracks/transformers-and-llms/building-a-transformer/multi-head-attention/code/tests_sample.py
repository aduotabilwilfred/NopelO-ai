import numpy as np
from nopelo_testing import case, check


@case()
def the_first_head_gets_the_first_columns(solution):
    x = np.arange(8.0).reshape(1, 8)
    check.value(solution.split_heads(x, 2), [[[0, 1, 2, 3]], [[4, 5, 6, 7]]])


@case()
def merging_undoes_splitting(solution):
    x = np.arange(24.0).reshape(3, 8)
    check.value(solution.merge_heads(solution.split_heads(x, 4)), x)
