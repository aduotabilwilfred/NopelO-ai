import numpy as np
from nopelo_testing import case, check


@case()
def a_zero_gamma_keeps_only_the_immediate_reward(solution):
    r = np.array([3.0, -1.0, 2.0])
    check.value(solution.discounted_returns(r, 0.0), r)


@case()
def a_gamma_of_one_is_a_suffix_sum(solution):
    check.value(solution.discounted_returns(np.array([1.0, 2.0, 3.0, 4.0]), 1.0), [10, 9, 7, 4])


@case()
def matches_the_explicit_sum(solution):
    r = np.random.default_rng(0).normal(size=7); g = 0.9
    exp = np.array([sum(g ** k * r[t + k] for k in range(len(r) - t)) for t in range(len(r))])
    check.value(solution.discounted_returns(r, g), exp)


@case()
def a_single_reward(solution):
    check.value(solution.discounted_returns(np.array([5.0]), 0.7), [5.0])


@case()
def a_late_reward_is_discounted_for_every_earlier_step(solution):
    check.value(solution.discounted_returns(np.array([0.0, 0.0, 0.0, 8.0]), 0.5), [1.0, 2.0, 4.0, 8.0])


@case()
def an_early_reward_does_not_reach_back(solution):
    check.value(solution.discounted_returns(np.array([8.0, 0.0, 0.0]), 0.5), [8.0, 0.0, 0.0])


@case()
def negative_rewards_are_allowed(solution):
    check.value(solution.discounted_returns(np.array([-1.0, -1.0]), 0.5), [-1.5, -1.0])


@case()
def the_input_is_not_changed(solution):
    r = np.array([1.0, 2.0, 3.0])
    solution.discounted_returns(r, 0.9)
    check.value(r, [1, 2, 3])


@case(check_type="shape")
def one_return_per_step(solution):
    check.shape(solution.discounted_returns(np.ones(6), 0.9), (6,))
    check.shape(solution.discounted_returns(np.array([]), 0.9), (0,))


@case(check_type="edge")
def gamma_above_one_raises(solution):
    check.raises(lambda: solution.discounted_returns(np.ones(3), 1.1), ValueError)


@case(check_type="edge")
def a_negative_gamma_raises(solution):
    check.raises(lambda: solution.discounted_returns(np.ones(3), -0.1), ValueError)


@case(check_type="edge")
def a_two_dimensional_input_raises(solution):
    check.raises(lambda: solution.discounted_returns(np.ones((2, 2)), 0.9), ValueError)
