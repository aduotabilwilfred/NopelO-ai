import numpy as np
from nopelo_testing import case, check


@case()
def entropy_of_a_fair_coin(solution):
    check.value(solution.cross_entropy([0.5, 0.5], [0.5, 0.5]), np.log(2))


@case()
def a_confident_correct_guess(solution):
    check.value(solution.cross_entropy([1, 0], [0.8, 0.2]), -np.log(0.8))
