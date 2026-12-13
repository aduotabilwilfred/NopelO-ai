import numpy as np
from nopelo_testing import case, check


def _ref(theta, actions, returns, b):
    p = np.exp(theta - theta.max()); p /= p.sum()
    b = np.broadcast_to(np.asarray(b, dtype=float), (len(actions),))
    g = np.zeros_like(theta)
    for a, G, bb in zip(actions, returns, b):
        e = np.zeros_like(theta); e[a] = 1.0
        g += (G - bb) * (e - p)
    return g / len(actions)


@case()
def matches_a_loop_with_a_scalar_baseline(solution):
    theta = np.array([0.4, -0.3, 0.1]); actions = np.array([2, 0, 1, 1]); returns = np.array([1.0, 0.0, 2.5, -1.0])
    check.value(solution.baseline_gradient(theta, actions, returns, 0.7), _ref(theta, actions, returns, 0.7))


@case()
def matches_a_loop_with_a_baseline_per_step(solution):
    theta = np.array([0.4, -0.3, 0.1]); actions = np.array([2, 0, 1, 1]); returns = np.array([1.0, 0.0, 2.5, -1.0]); b = np.array([0.5, 0.1, 2.0, -0.5])
    check.value(solution.baseline_gradient(theta, actions, returns, b), _ref(theta, actions, returns, b))


@case()
def a_baseline_equal_to_the_returns_gives_zero(solution):
    r = np.array([2.0, 5.0, 3.0])
    check.value(solution.baseline_gradient(np.array([0.1, 0.2]), np.array([0, 1, 1]), r, r), [0.0, 0.0])


@case()
def a_constant_baseline_does_not_change_the_expected_gradient(solution):
    a = solution.baseline_gradient(np.zeros(2), np.array([0, 1]), np.array([3.0, 1.0]), 0.0)
    b = solution.baseline_gradient(np.zeros(2), np.array([0, 1]), np.array([3.0, 1.0]), 50.0)
    check.value(b, a)


@case()
def a_baseline_does_change_a_single_sample(solution):
    a = solution.baseline_gradient(np.zeros(2), np.array([0]), np.array([3.0]), 0.0)
    b = solution.baseline_gradient(np.zeros(2), np.array([0]), np.array([3.0]), 3.0)
    check.value(a, [1.5, -1.5])
    check.value(b, [0.0, 0.0])


@case()
def a_baseline_above_the_return_flips_the_push(solution):
    check.value(solution.baseline_gradient(np.zeros(2), np.array([0]), np.array([1.0]), 3.0), [-1.0, 1.0])


@case(check_type="edge")
def huge_logits_stay_finite(solution):
    g = solution.baseline_gradient(np.array([1000.0, 0.0]), np.array([1]), np.array([2.0]), 1.0)
    check.finite(g)


@case(check_type="shape")
def one_entry_per_action(solution):
    check.shape(solution.baseline_gradient(np.zeros(4), np.array([0, 1]), np.array([1.0, 2.0]), 1.0), (4,))


@case(check_type="edge")
def a_baseline_of_length_one_is_not_a_scalar(solution):
    check.raises(lambda: solution.baseline_gradient(np.zeros(2), np.array([0, 1, 0]), np.array([1.0, 2.0, 3.0]), np.array([1.0])), ValueError)


@case(check_type="edge")
def a_negative_action_raises(solution):
    check.raises(lambda: solution.baseline_gradient(np.zeros(2), np.array([-1]), np.array([1.0]), 0.0), ValueError)
