import numpy as np
from nopelo_testing import case, check


@case()
def it_uses_the_action_taken_not_the_best_one(solution):
    Q = np.array([[0.0, 0.0], [5.0, 1.0]])
    out = solution.sarsa_update(Q, 0, 1, 0.0, 1, 1, 1.0, 1.0, False)
    check.value(out[0, 1], 1.0)


@case()
def it_is_not_the_average_over_actions(solution):
    Q = np.array([[0.0, 0.0], [4.0, 0.0]])
    out = solution.sarsa_update(Q, 0, 0, 0.0, 1, 0, 1.0, 1.0, False)
    check.value(out[0, 0], 4.0)


@case()
def a_terminal_step_has_no_future_value(solution):
    Q = np.array([[0.0, 0.0], [9.0, 9.0]])
    out = solution.sarsa_update(Q, 0, 0, 2.0, 1, 0, 0.5, 0.9, True)
    check.value(out[0, 0], 1.0)


@case()
def only_one_entry_changes(solution):
    Q = np.arange(6.0).reshape(3, 2)
    out = solution.sarsa_update(Q, 1, 0, 1.0, 2, 1, 0.5, 0.5, False)
    exp = Q.copy(); exp[1, 0] = Q[1, 0] + 0.5 * (1.0 + 0.5 * Q[2, 1] - Q[1, 0])
    check.value(out, exp)


@case()
def the_discount_and_learning_rate_matter(solution):
    Q = np.array([[0.0, 0.0], [0.0, 8.0]])
    out = solution.sarsa_update(Q, 0, 0, 1.0, 1, 1, 0.25, 0.5, False)
    check.value(out[0, 0], 0.25 * (1.0 + 0.5 * 8.0))


@case()
def the_reward_is_included(solution):
    Q = np.zeros((2, 2))
    out = solution.sarsa_update(Q, 1, 1, 3.0, 0, 0, 1.0, 0.9, False)
    check.value(out[1, 1], 3.0)


@case()
def the_input_is_not_changed(solution):
    Q = np.array([[0.5, 0.0], [1.0, 3.0]])
    solution.sarsa_update(Q, 0, 0, 0.0, 1, 0, 0.5, 1.0, False)
    check.value(Q, [[0.5, 0.0], [1.0, 3.0]])


@case(check_type="edge")
def a_negative_action_raises(solution):
    check.raises(lambda: solution.sarsa_update(np.zeros((2, 2)), 0, -1, 0.0, 1, 0, 0.5, 0.9, False), ValueError)


@case(check_type="edge")
def a_state_out_of_range_raises(solution):
    check.raises(lambda: solution.sarsa_update(np.zeros((2, 2)), 0, 0, 0.0, 5, 0, 0.5, 0.9, False), ValueError)


@case(check_type="edge")
def a_discount_above_one_raises(solution):
    check.raises(lambda: solution.sarsa_update(np.zeros((2, 2)), 0, 0, 0.0, 1, 0, 0.5, 1.5, False), ValueError)
