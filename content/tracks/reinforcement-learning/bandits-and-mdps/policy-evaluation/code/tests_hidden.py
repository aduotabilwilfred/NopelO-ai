import numpy as np
from nopelo_testing import case, check


@case()
def a_self_loop_gives_a_geometric_series(solution):
    check.value(solution.evaluate_policy(np.array([[1.0]]), np.array([1.0]), 0.9), [10.0])


@case()
def gamma_zero_gives_the_rewards(solution):
    P = np.array([[0.5, 0.5], [0.2, 0.8]]); R = np.array([3.0, -1.0])
    check.value(solution.evaluate_policy(P, R, 0.0), R)


@case()
def the_result_satisfies_the_bellman_equation(solution):
    rng = np.random.default_rng(0)
    P = rng.random((5, 5)); P /= P.sum(axis=1, keepdims=True); R = rng.normal(size=5)
    V = solution.evaluate_policy(P, R, 0.9)
    check.value(V, R + 0.9 * P @ V)


@case()
def a_stochastic_two_state_example(solution):
    P = np.array([[0.5, 0.5], [0.0, 1.0]]); R = np.array([1.0, 0.0])
    check.value(solution.evaluate_policy(P, R, 0.5), [1 / (1 - 0.25), 0.0])


@case()
def a_longer_chain_with_a_terminal_reward(solution):
    P = np.array([[0.0, 1.0, 0.0], [0.0, 0.0, 1.0], [0.0, 0.0, 1.0]]); R = np.array([0.0, 0.0, 10.0])
    check.value(solution.evaluate_policy(P, R, 0.5), [5.0, 10.0, 20.0])


@case()
def the_transition_direction_matters(solution):
    P = np.array([[0.0, 1.0], [0.5, 0.5]]); R = np.array([1.0, 2.0])
    V = solution.evaluate_policy(P, R, 0.8)
    check.value(V, R + 0.8 * P @ V)
    check.value(bool(abs(V[0] - 1.0 - 0.8 * V[1]) < 1e-9), True)


@case()
def the_inputs_are_not_changed(solution):
    P = np.array([[0.5, 0.5], [0.5, 0.5]]); R = np.array([1.0, 2.0])
    solution.evaluate_policy(P, R, 0.5)
    check.value(P, [[0.5, 0.5], [0.5, 0.5]])
    check.value(R, [1, 2])


@case(check_type="shape")
def one_value_per_state(solution):
    P = np.full((4, 4), 0.25)
    check.shape(solution.evaluate_policy(P, np.ones(4), 0.9), (4,))


@case(check_type="edge")
def rows_that_do_not_sum_to_one_raise(solution):
    check.raises(lambda: solution.evaluate_policy(np.array([[0.5, 0.2], [0.5, 0.5]]), np.ones(2), 0.5), ValueError)


@case(check_type="edge")
def gamma_of_one_raises(solution):
    check.raises(lambda: solution.evaluate_policy(np.eye(2), np.ones(2), 1.0), ValueError)


@case(check_type="edge")
def a_negative_probability_raises(solution):
    check.raises(lambda: solution.evaluate_policy(np.array([[1.5, -0.5], [0.5, 0.5]]), np.ones(2), 0.5), ValueError)


@case(check_type="edge")
def a_reward_vector_of_the_wrong_length_raises(solution):
    check.raises(lambda: solution.evaluate_policy(np.eye(2), np.ones((2, 1)), 0.5), ValueError)
