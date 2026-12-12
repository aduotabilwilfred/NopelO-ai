import numpy as np
from nopelo_testing import case, check


def _mdp():
    P = np.array([
        [[1.0, 0.0, 0.0], [1.0, 0.0, 0.0], [0.0, 0.0, 1.0]],
        [[0.0, 1.0, 0.0], [0.0, 0.0, 1.0], [0.0, 0.0, 1.0]],
    ])
    R = np.array([[0.0, 0.0], [0.0, 0.0], [1.0, 1.0]])
    return P, R


@case()
def it_finds_the_path_to_the_reward(solution):
    P, R = _mdp()
    V, pol = solution.value_iteration(P, R, 0.9, 50)
    check.value(pol[:2], [1, 1])
    check.value(V[2], 10.0, atol=0.2)
    check.value(V[1], 0.9 * V[2], atol=0.05)
    check.value(V[0], 0.9 * V[1], atol=0.05)


@case()
def zero_iterations_give_zero_values_and_the_greedy_immediate_policy(solution):
    V, pol = solution.value_iteration(np.ones((2, 1, 1)), np.array([[1.0, 2.0]]), 0.9, 0)
    check.value(V, [0.0])
    check.value(pol, [1])


@case()
def the_policy_uses_the_final_values(solution):
    P = np.array([[[1.0, 0.0], [0.0, 1.0]], [[0.0, 1.0], [0.0, 1.0]]])
    R = np.array([[1.0, 0.0], [10.0, 10.0]])
    V, pol = solution.value_iteration(P, R, 0.9, 1)
    check.value(V, [1.0, 10.0])
    check.value(pol[0], 1)


@case()
def one_sweep_is_the_best_immediate_reward(solution):
    R = np.array([[1.0, 5.0], [3.0, 2.0]])
    P = np.stack([np.eye(2), np.eye(2)])
    V, _ = solution.value_iteration(P, R, 0.9, 1)
    check.value(V, [5.0, 3.0])


@case()
def the_values_converge_to_the_fixed_point(solution):
    P = np.ones((2, 1, 1)); R = np.array([[1.0, 2.0]])
    V, _ = solution.value_iteration(P, R, 0.5, 60)
    check.value(V, [4.0])


@case()
def the_result_satisfies_the_bellman_optimality_equation(solution):
    rng = np.random.default_rng(0)
    P = rng.random((3, 4, 4)); P /= P.sum(axis=2, keepdims=True); R = rng.normal(size=(4, 3))
    V, pol = solution.value_iteration(P, R, 0.8, 200)
    Q = R + 0.8 * np.einsum("ast,t->sa", P, V)
    check.value(V, Q.max(axis=1), atol=1e-6)
    check.value(pol, Q.argmax(axis=1))


@case()
def a_discount_changes_which_action_wins(solution):
    # action 0: small reward now, stay; action 1: nothing now, then a large reward state
    P = np.array([[[1.0, 0.0], [0.0, 1.0]], [[0.0, 1.0], [0.0, 1.0]]])
    R = np.array([[1.0, 0.0], [10.0, 10.0]])
    _, low = solution.value_iteration(P, R, 0.1, 100)
    _, high = solution.value_iteration(P, R, 0.9, 100)
    check.value(low[0], 0)
    check.value(high[0], 1)


@case()
def ties_choose_the_lowest_action(solution):
    P = np.ones((3, 1, 1)); R = np.array([[2.0, 2.0, 1.0]])
    _, pol = solution.value_iteration(P, R, 0.5, 5)
    check.value(pol, [0])


@case()
def the_inputs_are_not_changed(solution):
    P = np.ones((2, 1, 1)); R = np.array([[1.0, 2.0]])
    solution.value_iteration(P, R, 0.5, 3)
    check.value(P, np.ones((2, 1, 1)))
    check.value(R, [[1, 2]])


@case(check_type="shape")
def shapes(solution):
    P = np.full((3, 5, 5), 0.2); R = np.zeros((5, 3))
    V, pol = solution.value_iteration(P, R, 0.9, 4)
    check.shape(V, (5,))
    check.shape(pol, (5,))


@case(check_type="edge")
def gamma_of_one_raises(solution):
    check.raises(lambda: solution.value_iteration(np.ones((2, 1, 1)), np.ones((1, 2)), 1.0, 3), ValueError)


@case(check_type="edge")
def a_bad_transition_row_raises(solution):
    P = np.array([[[0.5, 0.2], [0.5, 0.5]], [[0.5, 0.5], [0.5, 0.5]]])
    check.raises(lambda: solution.value_iteration(P, np.ones((2, 2)), 0.5, 3), ValueError)


@case(check_type="edge")
def a_negative_iteration_count_raises(solution):
    check.raises(lambda: solution.value_iteration(np.ones((2, 1, 1)), np.ones((1, 2)), 0.5, -1), ValueError)


@case(check_type="edge")
def a_reward_array_of_the_wrong_shape_raises(solution):
    check.raises(lambda: solution.value_iteration(np.ones((2, 1, 1)), np.ones((2, 1)), 0.5, 3), ValueError)
