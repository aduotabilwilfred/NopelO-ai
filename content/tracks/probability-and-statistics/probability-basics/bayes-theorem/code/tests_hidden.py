import numpy as np
from nopelo_testing import case, check


@case()
def nobody_sick_means_nobody_is_sick(solution):
    check.value(solution.posterior(0, 0.9, 0.1), 0)


@case()
def a_perfect_test(solution):
    check.value(solution.posterior(0.02, 0.9, 0), 1)


@case()
def a_useless_test_leaves_the_prior(solution):
    check.value(solution.posterior(0.3, 0.5, 0.5), 0.3)


@case()
def more_sick_raises_the_posterior(solution):
    check.value(solution.posterior(0.2, 0.8, 0.1) > solution.posterior(0.1, 0.8, 0.1), True)


@case()
def a_second_example(solution):
    check.value(solution.posterior(0.1, 0.8, 0.2), 0.08 / (0.08 + 0.18))


@case(check_type="shape")
def returns_one_number(solution):
    check.shape(solution.posterior(0.1, 0.5, 0.5), ())


@case(check_type="edge")
def probability_above_one_raises(solution):
    check.raises(lambda: solution.posterior(1.2, 0.9, 0.1), ValueError)


@case(check_type="edge")
def nobody_can_test_positive_raises(solution):
    check.raises(lambda: solution.posterior(0, 0.9, 0), ValueError)
