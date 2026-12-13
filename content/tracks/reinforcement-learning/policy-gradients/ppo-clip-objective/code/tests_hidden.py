import numpy as np
from nopelo_testing import case, check


@case()
def a_ratio_above_the_range_with_a_negative_advantage_is_not_clipped(solution):
    check.value(solution.ppo_clip_objective(np.log([1.5]), np.zeros(1), np.array([-2.0]), 0.2), -3.0)


@case()
def a_ratio_below_the_range_with_a_positive_advantage_is_not_clipped(solution):
    check.value(solution.ppo_clip_objective(np.log([0.5]), np.zeros(1), np.array([2.0]), 0.2), 1.0)


@case()
def a_ratio_below_the_range_with_a_negative_advantage_is_clipped(solution):
    check.value(solution.ppo_clip_objective(np.log([0.5]), np.zeros(1), np.array([-2.0]), 0.2), -1.6)


@case()
def the_four_cases_are_averaged(solution):
    new = np.log([1.5, 1.5, 0.5, 0.5]); adv = np.array([2.0, -2.0, 2.0, -2.0])
    check.value(solution.ppo_clip_objective(new, np.zeros(4), adv, 0.2), -0.3)


@case()
def inside_the_range_nothing_is_clipped(solution):
    new = np.log([1.1, 0.9]); adv = np.array([3.0, -1.0])
    check.value(solution.ppo_clip_objective(new, np.zeros(2), adv, 0.2), (1.1 * 3.0 + 0.9 * -1.0) / 2)


@case()
def equal_policies_give_the_mean_advantage(solution):
    lp = np.array([-1.0, -2.0, -0.5]); adv = np.array([1.0, -3.0, 2.0])
    check.value(solution.ppo_clip_objective(lp, lp, adv, 0.2), 0.0)


@case()
def the_ratio_is_the_exponential_of_the_log_difference(solution):
    check.value(solution.ppo_clip_objective(np.array([-1.0]), np.array([-1.5]), np.array([1.0]), 0.9), np.exp(0.5))


@case()
def a_wider_range_clips_less(solution):
    wide = solution.ppo_clip_objective(np.log([1.5]), np.zeros(1), np.array([2.0]), 0.6)
    check.value(wide, 3.0)


@case()
def the_result_is_a_python_float(solution):
    out = solution.ppo_clip_objective(np.zeros(2), np.zeros(2), np.ones(2), 0.2)
    check.value(isinstance(out, float), True)


@case(check_type="edge")
def a_clip_range_above_one_raises(solution):
    check.raises(lambda: solution.ppo_clip_objective(np.zeros(2), np.zeros(2), np.ones(2), 1.5), ValueError)


@case(check_type="edge")
def mismatched_lengths_raise(solution):
    check.raises(lambda: solution.ppo_clip_objective(np.zeros(2), np.zeros(3), np.ones(2), 0.2), ValueError)
