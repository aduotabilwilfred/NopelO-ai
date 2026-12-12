import numpy as np
from nopelo_testing import case, check


@case()
def a_terminal_step_has_no_future_value(solution):
    out = solution.td_zero_update(np.array([1.0, 100.0]), 0, 2.0, 1, 0.5, 0.9, True)
    check.value(out, [1.5, 100.0])


@case()
def only_the_current_state_changes(solution):
    V = np.array([0.0, 1.0, 2.0, 3.0])
    out = solution.td_zero_update(V, 1, 0.5, 3, 0.1, 0.9, False)
    check.value(out[[0, 2, 3]], [0.0, 2.0, 3.0])
    check.value(out[1], 1.0 + 0.1 * (0.5 + 0.9 * 3.0 - 1.0))


@case()
def the_discount_matters(solution):
    out = solution.td_zero_update(np.array([0.0, 10.0]), 0, 0.0, 1, 1.0, 0.5, False)
    check.value(out[0], 5.0)


@case()
def the_learning_rate_scales_the_step(solution):
    a = solution.td_zero_update(np.array([0.0, 4.0]), 0, 1.0, 1, 0.25, 1.0, False)[0]
    b = solution.td_zero_update(np.array([0.0, 4.0]), 0, 1.0, 1, 1.0, 1.0, False)[0]
    check.value(a, 1.25)
    check.value(b, 5.0)


@case()
def a_self_transition_bootstraps_from_the_state_itself(solution):
    out = solution.td_zero_update(np.array([2.0, 0.0]), 0, 1.0, 0, 0.5, 0.5, False)
    check.value(out[0], 2.0 + 0.5 * (1.0 + 0.5 * 2.0 - 2.0))


@case()
def a_converged_value_does_not_move(solution):
    out = solution.td_zero_update(np.array([2.8, 2.0]), 0, 1.0, 1, 0.5, 0.9, False)
    check.value(out, [2.8, 2.0])


@case()
def the_input_is_not_changed(solution):
    V = np.array([1.0, 2.0])
    solution.td_zero_update(V, 0, 1.0, 1, 0.5, 0.9, False)
    check.value(V, [1.0, 2.0])


@case(check_type="edge")
def a_negative_state_raises(solution):
    check.raises(lambda: solution.td_zero_update(np.array([1.0, 2.0]), -1, 1.0, 1, 0.5, 0.9, False), ValueError)


@case(check_type="edge")
def a_state_past_the_end_raises(solution):
    check.raises(lambda: solution.td_zero_update(np.array([1.0, 2.0]), 0, 1.0, 2, 0.5, 0.9, False), ValueError)


@case(check_type="edge")
def a_learning_rate_above_one_raises(solution):
    check.raises(lambda: solution.td_zero_update(np.array([1.0, 2.0]), 0, 1.0, 1, 2.0, 0.9, False), ValueError)
