import numpy as np
from nopelo_testing import case, check


@case()
def one_undecided_positive(solution):
    check.value(solution.focal_loss([0.0], [1]), 0.25 * 0.25 * np.log(2))


@case()
def gamma_zero_is_weighted_cross_entropy(solution):
    check.value(solution.focal_loss([0.0, 0.0], [1, 0], alpha=0.5, gamma=0.0), np.log(2))
