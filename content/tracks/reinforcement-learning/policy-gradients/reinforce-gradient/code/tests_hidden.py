import numpy as np
from nopelo_testing import case, check


def _ref(theta, actions, returns):
    p = np.exp(theta - theta.max()); p /= p.sum()
    g = np.zeros_like(theta)
    for a, G in zip(actions, returns):
        e = np.zeros_like(theta); e[a] = 1.0
        g += G * (e - p)
    return g / len(actions)


@case()
def matches_a_loop_over_the_steps(solution):
    theta = np.array([0.3, -0.2, 0.8]); actions = np.array([0, 2, 2, 1, 0]); returns = np.array([1.0, -0.5, 2.0, 0.3, 0.7])
    check.value(solution.reinforce_gradient(theta, actions, returns), _ref(theta, actions, returns))


@case()
def a_negative_return_pushes_the_other_way(solution):
    g = solution.reinforce_gradient(np.zeros(3), np.array([1]), np.array([-3.0]))
    check.value(g, [1.0, -2.0, 1.0])


@case()
def the_gradient_sums_to_zero_over_the_actions(solution):
    g = solution.reinforce_gradient(np.array([1.0, -1.0, 0.5, 0.0]), np.array([3, 0, 1]), np.array([1.0, 2.0, -1.0]))
    check.value(g.sum(), 0.0, atol=1e-9)


@case()
def a_likely_action_needs_a_smaller_push(solution):
    g = solution.reinforce_gradient(np.array([3.0, 0.0]), np.array([0]), np.array([1.0]))
    p0 = np.exp(3.0) / (np.exp(3.0) + 1.0)
    check.value(g[0], 1.0 - p0)


@case()
def it_averages_over_the_steps(solution):
    g1 = solution.reinforce_gradient(np.zeros(2), np.array([0]), np.array([2.0]))
    g2 = solution.reinforce_gradient(np.zeros(2), np.array([0, 0, 0]), np.array([2.0, 2.0, 2.0]))
    check.value(g2, g1)


@case(check_type="edge")
def huge_logits_stay_finite(solution):
    g = solution.reinforce_gradient(np.array([1000.0, 0.0]), np.array([1]), np.array([1.0]))
    check.finite(g)
    check.value(g, [-1.0, 1.0])


@case()
def the_return_scales_the_gradient(solution):
    a = solution.reinforce_gradient(np.array([0.2, 0.1]), np.array([1]), np.array([1.0]))
    b = solution.reinforce_gradient(np.array([0.2, 0.1]), np.array([1]), np.array([4.0]))
    check.value(b, 4.0 * a)


@case(check_type="shape")
def one_entry_per_action(solution):
    check.shape(solution.reinforce_gradient(np.zeros(5), np.array([0, 1]), np.array([1.0, 1.0])), (5,))


@case(check_type="edge")
def a_negative_action_raises(solution):
    check.raises(lambda: solution.reinforce_gradient(np.zeros(3), np.array([-1]), np.array([1.0])), ValueError)


@case(check_type="edge")
def mismatched_lengths_raise(solution):
    check.raises(lambda: solution.reinforce_gradient(np.zeros(3), np.array([0, 1]), np.array([1.0])), ValueError)
