import numpy as np
from nopelo_testing import case, check


@case()
def untried_arms_come_first_lowest_index_first(solution):
    check.value(solution.ucb_action(np.array([9.0, 0.0, 0.0]), np.array([5.0, 0.0, 0.0]), 10, 1.0), 1)


@case()
def a_zero_c_is_plain_greedy(solution):
    check.value(solution.ucb_action(np.array([1.0, 3.0, 2.0]), np.array([100.0, 1.0, 1.0]), 102, 0.0), 1)


@case()
def a_large_bonus_beats_a_better_estimate(solution):
    check.value(solution.ucb_action(np.array([5.0, 4.0]), np.array([100.0, 2.0]), 102, 2.0), 1)


@case()
def a_big_estimate_beats_a_small_bonus(solution):
    check.value(solution.ucb_action(np.array([10.0, 1.0]), np.array([50.0, 40.0]), 90, 1.0), 0)


@case()
def the_bonus_uses_the_total_count_not_the_arm_count(solution):
    q = np.array([0.0, 0.5]); n = np.array([10.0, 10.0])
    check.value(solution.ucb_action(q, n, 20, 0.01), 1)
    check.value(solution.ucb_action(np.array([0.0, 0.0]), np.array([3.0, 6.0]), 9, 1.0), 0)


@case()
def the_constant_c_scales_the_bonus(solution):
    q = np.array([5.0, 4.0]); n = np.array([100.0, 2.0])
    check.value(solution.ucb_action(q, n, 102, 0.5), 0)
    check.value(solution.ucb_action(q, n, 102, 1.0), 1)


@case()
def the_bonus_uses_ln_of_the_total_pulls(solution):
    check.value(solution.ucb_action(np.array([0.0, 0.5]), np.array([2.0, 10.0]), 12, 1.0), 0)


@case()
def the_bonus_has_a_square_root(solution):
    q = np.array([1.0, 0.0]); n = np.array([4.0, 1.0]); t = 5
    scores = q + 0.5 * np.sqrt(np.log(t) / n)
    check.value(solution.ucb_action(q, n, t, 0.5), int(np.argmax(scores)))
    check.value(solution.ucb_action(np.array([1.0, 0.0]), np.array([4.0, 1.0]), 5, 1.0), 0)


@case()
def ties_go_to_the_lowest_index(solution):
    check.value(solution.ucb_action(np.array([2.0, 2.0, 2.0]), np.array([5.0, 5.0, 5.0]), 15, 1.0), 0)


@case()
def a_neglected_arm_is_eventually_retried(solution):
    q = np.array([1.0, 0.9]); n = np.array([10.0, 3.0])
    check.value(solution.ucb_action(q, n, 13, 1.0), 1)
    check.value(solution.ucb_action(q, np.array([10.0, 30.0]), 40, 1.0), 0)


@case()
def the_inputs_are_not_changed(solution):
    q = np.array([1.0, 2.0]); n = np.array([3.0, 4.0])
    solution.ucb_action(q, n, 7, 1.0)
    check.value(q, [1, 2])
    check.value(n, [3, 4])


@case(check_type="edge")
def t_below_one_raises(solution):
    check.raises(lambda: solution.ucb_action(np.ones(2), np.ones(2), 0, 1.0), ValueError)


@case(check_type="edge")
def a_negative_c_raises(solution):
    check.raises(lambda: solution.ucb_action(np.ones(2), np.ones(2), 5, -1.0), ValueError)


@case(check_type="edge")
def mismatched_lengths_raise(solution):
    check.raises(lambda: solution.ucb_action(np.ones(3), np.ones(2), 5, 1.0), ValueError)
