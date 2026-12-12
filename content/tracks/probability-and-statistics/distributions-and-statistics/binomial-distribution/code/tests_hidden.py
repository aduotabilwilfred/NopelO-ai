import numpy as np
from nopelo_testing import case, check


import math
from fractions import Fraction


@case()
def an_uneven_coin(solution):
    check.value(solution.binomial_pmf(1, 3, 0.2), 0.384)


@case()
def all_probabilities_add_to_one(solution):
    check.value(solution.binomial_pmf(np.arange(0, 21), 20, 0.3).sum(), 1)


@case()
def array_of_counts(solution):
    check.value(solution.binomial_pmf(np.arange(5), 4, 0.5), np.array([1, 4, 6, 4, 1]) / 16)


@case()
def certain_and_impossible(solution):
    check.value(solution.binomial_pmf(0, 5, 0.0), 1)
    check.value(solution.binomial_pmf(5, 5, 1.0), 1)
    check.value(solution.binomial_pmf(3, 5, 0.0), 0)


@case()
def counts_outside_the_range_are_impossible(solution):
    check.value(solution.binomial_pmf(-1, 10, 0.5), 0)
    check.value(solution.binomial_pmf(11, 10, 0.5), 0)


@case()
def large_n_does_not_overflow(solution):
    exact = float(Fraction(math.comb(2000, 1000), 2 ** 2000))
    check.value(solution.binomial_pmf(1000, 2000, 0.5), exact, rtol=1e-8)


@case(check_type="shape")
def scalar_in_scalar_out(solution):
    check.shape(solution.binomial_pmf(1, 3, 0.5), ())


@case(check_type="edge")
def p_above_one_raises(solution):
    check.raises(lambda: solution.binomial_pmf(1, 3, 1.5), ValueError)


@case(check_type="edge")
def negative_n_raises(solution):
    check.raises(lambda: solution.binomial_pmf(1, -3, 0.5), ValueError)
