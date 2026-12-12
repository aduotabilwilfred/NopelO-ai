import numpy as np
from nopelo_testing import case, check


@case()
def sizes_of_the_batches(solution):
    check.value([len(b) for b in solution.make_batches(10, 4, seed=0)], [4, 4, 2])


@case()
def uses_the_shuffled_order(solution):
    got = np.concatenate(solution.make_batches(10, 4, seed=3))
    check.value(got, np.random.default_rng(3).permutation(10))
