import numpy as np
from nopelo_testing import case, check


@case()
def an_exact_assignment(solution):
    check.value(solution.kfold_assign(8, 4, seed=0), [1, 2, 0, 2, 1, 0, 3, 3])


@case()
def fold_sizes_for_ten_samples(solution):
    check.value(np.bincount(solution.kfold_assign(10, 3)), [4, 3, 3])
