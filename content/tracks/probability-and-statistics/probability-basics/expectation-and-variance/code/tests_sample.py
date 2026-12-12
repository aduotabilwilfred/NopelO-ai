import numpy as np
from nopelo_testing import case, check


@case()
def fair_die(solution):
    check.value(np.array(solution.expectation_variance([1, 2, 3, 4, 5, 6], [1 / 6] * 6)), [3.5, 35 / 12])


@case()
def biased_coin(solution):
    check.value(np.array(solution.expectation_variance([0, 1], [0.3, 0.7])), [0.7, 0.21])
