import numpy as np
from nopelo_testing import case, check


@case()
def hard_term_alone_is_cross_entropy(solution):
    check.value(solution.distillation_loss([[0.0, 0.0]], [[5.0, 1.0]], [0], 3.0, 0.0), np.log(2))


@case()
def soft_term_is_scaled_by_t_squared(solution):
    check.value(solution.distillation_loss([[0.0, 0.0]], [[0.0, 0.0]], [0], 2.0, 1.0), 4 * np.log(2))
