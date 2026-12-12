import numpy as np
from nopelo_testing import case, check


@case()
def three_weighted_values(solution):
    check.value(np.array(solution.expectation_variance([1, 2, 3], [0.5, 0.3, 0.2])), [1.7, 0.61])


@case()
def constant_has_no_variance(solution):
    mean, var = solution.expectation_variance([4, 9], [1.0, 0.0])
    check.value(mean, 4)
    check.value(var, 0, atol=1e-12)


@case()
def negative_values(solution):
    check.value(np.array(solution.expectation_variance([-1, 1], [0.5, 0.5])), [0, 1], atol=1e-12)


@case()
def values_need_not_be_in_order(solution):
    check.value(np.array(solution.expectation_variance([3, 1, 2], [0.2, 0.5, 0.3])), [1.7, 0.61])


@case(check_type="shape")
def returns_a_pair(solution):
    check.shape(np.asarray(solution.expectation_variance([0, 1], [0.5, 0.5])), (2,))


@case(check_type="edge")
def probabilities_must_add_to_one(solution):
    check.raises(lambda: solution.expectation_variance([1, 2], [0.5, 0.6]), ValueError)


@case(check_type="edge")
def lengths_must_match(solution):
    check.raises(lambda: solution.expectation_variance([1, 2, 3], [0.5, 0.5]), ValueError)


@case(check_type="edge")
def negative_probability_raises(solution):
    check.raises(lambda: solution.expectation_variance([1, 2], [1.5, -0.5]), ValueError)
