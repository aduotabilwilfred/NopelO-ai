import numpy as np
from nopelo_testing import case, check


@case()
def a_finished_episode_has_no_future_term(solution):
    Q = np.array([[0.0, 0.0], [0.0, 4.0]])
    check.value(solution.q_learning_update(Q, 0, 1, 1.0, 1, 0.5, 0.9, True), [[0.0, 0.5], [0.0, 4.0]])


@case()
def alpha_one_jumps_straight_to_the_target(solution):
    Q = np.array([[7.0, 0.0], [1.0, 3.0]])
    out = solution.q_learning_update(Q, 0, 0, 2.0, 1, 1.0, 0.5, False)
    check.value(out[0, 0], 2.0 + 0.5 * 3.0)


@case()
def the_best_next_action_is_used_not_the_same_action(solution):
    Q = np.array([[0.0, 0.0], [10.0, 1.0]])
    out = solution.q_learning_update(Q, 0, 1, 0.0, 1, 1.0, 1.0, False)
    check.value(out[0, 1], 10.0)


@case()
def only_one_entry_changes(solution):
    Q = np.arange(6.0).reshape(3, 2)
    out = solution.q_learning_update(Q, 1, 0, 1.0, 2, 0.1, 0.9, False)
    mask = np.ones((3, 2), dtype=bool); mask[1, 0] = False
    check.value(out[mask], Q[mask])
    check.value(bool(out[1, 0] != Q[1, 0]), True)


@case()
def a_value_already_at_the_target_does_not_move(solution):
    Q = np.array([[5.0, 0.0], [10.0, 0.0]])
    out = solution.q_learning_update(Q, 0, 0, -4.0, 1, 0.3, 0.9, False)
    check.value(out[0, 0], 5.0)


@case()
def gamma_zero_ignores_the_next_state(solution):
    Q = np.array([[0.0, 0.0], [100.0, 100.0]])
    out = solution.q_learning_update(Q, 0, 0, 3.0, 1, 0.5, 0.0, False)
    check.value(out[0, 0], 1.5)


@case()
def repeated_updates_converge_to_the_target(solution):
    Q = np.zeros((2, 1))
    for _ in range(200):
        Q = solution.q_learning_update(Q, 0, 0, 1.0, 1, 0.2, 0.9, True)
    check.value(Q[0, 0], 1.0, atol=1e-6)


@case()
def the_table_you_pass_in_is_not_changed(solution):
    Q = np.array([[1.0, 2.0], [3.0, 4.0]])
    solution.q_learning_update(Q, 0, 0, 1.0, 1, 0.5, 0.9, False)
    check.value(Q, [[1, 2], [3, 4]])


@case(check_type="shape")
def the_table_keeps_its_shape(solution):
    check.shape(solution.q_learning_update(np.zeros((4, 3)), 3, 2, 1.0, 0, 0.5, 0.9, False), (4, 3))


@case(check_type="edge")
def a_negative_action_raises(solution):
    check.raises(lambda: solution.q_learning_update(np.zeros((2, 2)), 0, -1, 1.0, 1, 0.5, 0.9, False), ValueError)


@case(check_type="edge")
def a_state_out_of_range_raises(solution):
    check.raises(lambda: solution.q_learning_update(np.zeros((2, 2)), 2, 0, 1.0, 1, 0.5, 0.9, False), ValueError)


@case(check_type="edge")
def a_zero_learning_rate_raises(solution):
    check.raises(lambda: solution.q_learning_update(np.zeros((2, 2)), 0, 0, 1.0, 1, 0.0, 0.9, False), ValueError)


@case(check_type="edge")
def gamma_above_one_raises(solution):
    check.raises(lambda: solution.q_learning_update(np.zeros((2, 2)), 0, 0, 1.0, 1, 0.5, 1.5, False), ValueError)
