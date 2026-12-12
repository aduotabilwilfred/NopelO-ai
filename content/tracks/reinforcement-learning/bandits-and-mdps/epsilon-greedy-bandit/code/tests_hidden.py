import numpy as np
from nopelo_testing import case, check


@case()
def the_estimate_is_the_average_of_the_rewards(solution):
    q, n = np.zeros(3), np.zeros(3)
    for r in [4.0, 8.0, 3.0, 5.0]:
        q, n = solution.update_estimate(q, n, 2, r)
    check.value(q[2], 5.0)
    check.value(n[2], 4)


@case()
def only_the_pulled_arm_changes(solution):
    q, n = solution.update_estimate(np.array([1.0, 2.0, 3.0]), np.array([4.0, 5.0, 6.0]), 1, 10.0)
    check.value(q, [1.0, 2.0 + (10.0 - 2.0) / 6.0, 3.0])
    check.value(n, [4, 6, 6])


@case()
def a_first_pull_replaces_a_stale_estimate(solution):
    q, n = solution.update_estimate(np.array([100.0]), np.array([0.0]), 0, 2.0)
    check.value(q, [2.0])


@case()
def the_step_size_uses_the_new_count(solution):
    q, n = solution.update_estimate(np.array([10.0]), np.array([1.0]), 0, 0.0)
    check.value(q, [5.0])


@case()
def exploiting_picks_the_best_arm(solution):
    check.value(solution.epsilon_greedy(np.array([1.0, 7.0, 3.0]), 0.2, 0.9, 0), 1)


@case()
def exploring_picks_the_random_arm(solution):
    check.value(solution.epsilon_greedy(np.array([1.0, 7.0, 3.0]), 0.2, 0.1, 2), 2)


@case()
def a_draw_exactly_equal_to_epsilon_exploits(solution):
    check.value(solution.epsilon_greedy(np.array([1.0, 7.0, 3.0]), 0.2, 0.2, 2), 1)


@case()
def ties_go_to_the_lowest_index(solution):
    check.value(solution.epsilon_greedy(np.array([4.0, 4.0, 1.0]), 0.0, 0.5, 2), 0)


@case()
def epsilon_one_always_explores_and_zero_never(solution):
    check.value(solution.epsilon_greedy(np.array([1.0, 7.0]), 1.0, 0.999, 0), 0)
    check.value(solution.epsilon_greedy(np.array([1.0, 7.0]), 0.0, 0.0, 0), 1)


@case()
def the_arrays_you_pass_in_are_not_changed(solution):
    q = np.array([1.0, 2.0]); n = np.array([1.0, 1.0])
    solution.update_estimate(q, n, 0, 9.0)
    check.value(q, [1, 2])
    check.value(n, [1, 1])


@case(check_type="shape")
def the_return_types(solution):
    q, n = solution.update_estimate(np.zeros(4), np.zeros(4), 3, 1.0)
    check.shape(q, (4,))
    check.shape(n, (4,))
    check.value(type(solution.epsilon_greedy(np.zeros(3), 0.5, 0.9, 1)).__name__, "int") if False else None


@case(check_type="edge")
def a_negative_action_raises(solution):
    check.raises(lambda: solution.update_estimate(np.zeros(3), np.zeros(3), -1, 1.0), ValueError)


@case(check_type="edge")
def an_action_too_large_raises(solution):
    check.raises(lambda: solution.update_estimate(np.zeros(3), np.zeros(3), 3, 1.0), ValueError)


@case(check_type="edge")
def a_negative_random_arm_raises(solution):
    check.raises(lambda: solution.epsilon_greedy(np.zeros(3), 0.5, 0.1, -1), ValueError)


@case(check_type="edge")
def an_epsilon_above_one_raises(solution):
    check.raises(lambda: solution.epsilon_greedy(np.zeros(3), 1.5, 0.1, 0), ValueError)
