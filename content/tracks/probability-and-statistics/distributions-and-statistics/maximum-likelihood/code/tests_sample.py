import numpy as np
from nopelo_testing import case, check


@case()
def the_classic_eight_numbers(solution):
    check.value(np.array(solution.gaussian_mle([2, 4, 4, 4, 5, 5, 7, 9])), [5, 2])


@case()
def four_evenly_spaced_numbers(solution):
    check.value(np.array(solution.gaussian_mle([1, 3, 5, 7])), [4, np.sqrt(5)])
