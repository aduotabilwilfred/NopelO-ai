import numpy as np
from nopelo_testing import case, check


@case()
def two_heads_in_four(solution):
    check.value(solution.binomial_pmf(2, 4, 0.5), 0.375)


@case()
def no_successes(solution):
    check.value(solution.binomial_pmf(0, 3, 0.2), 0.512)
