import numpy as np
from nopelo_testing import case, check


def _ref(p, g, m, v, t, lr=0.001, b1=0.9, b2=0.999, eps=1e-8):
    m = b1 * m + (1 - b1) * g
    v = b2 * v + (1 - b2) * g * g
    return p - lr * (m / (1 - b1 ** t)) / (np.sqrt(v / (1 - b2 ** t)) + eps), m, v


@case()
def several_steps_match_a_reference(solution):
    rng = np.random.default_rng(0)
    p = rng.normal(size=3); m = np.zeros(3); v = np.zeros(3)
    rp, rm, rv = p.copy(), m.copy(), v.copy()
    for t in range(1, 8):
        g = rng.normal(size=3)
        p, m, v = solution.adam_step(p, g, m, v, t, lr=0.01)
        rp, rm, rv = _ref(rp, g, rm, rv, t, lr=0.01)
    check.value(p, rp)
    check.value(m, rm)
    check.value(v, rv)


@case()
def the_first_step_is_about_lr_times_the_sign(solution):
    p, _, _ = solution.adam_step(np.zeros(3), np.array([5.0, -0.001, 300.0]), np.zeros(3), np.zeros(3), 1, lr=0.01)
    check.value(p, [-0.01, 0.01, -0.01], atol=1e-5)


@case()
def bias_correction_changes_with_t(solution):
    g = np.array([1.0])
    p1, _, _ = solution.adam_step(np.zeros(1), g, np.array([0.5]), np.array([0.5]), 1, lr=0.1)
    p5, _, _ = solution.adam_step(np.zeros(1), g, np.array([0.5]), np.array([0.5]), 5, lr=0.1)
    r1, _, _ = _ref(np.zeros(1), g, np.array([0.5]), np.array([0.5]), 1, lr=0.1)
    r5, _, _ = _ref(np.zeros(1), g, np.array([0.5]), np.array([0.5]), 5, lr=0.1)
    check.value(p1, r1)
    check.value(p5, r5)


@case()
def a_zero_gradient_with_no_history_does_not_move(solution):
    p, m, v = solution.adam_step(np.array([3.0]), np.zeros(1), np.zeros(1), np.zeros(1), 1)
    check.value(p, [3.0])
    check.finite(p)


@case()
def the_step_opposes_the_gradient(solution):
    p, _, _ = solution.adam_step(np.array([0.0, 0.0]), np.array([1.0, -1.0]), np.zeros(2), np.zeros(2), 1, lr=0.1)
    check.value(bool(p[0] < 0 < p[1]), True)


@case()
def momentum_carries_over_a_zero_gradient(solution):
    p, m, v = solution.adam_step(np.array([0.0]), np.zeros(1), np.array([1.0]), np.array([1.0]), 3, lr=0.1)
    rp, rm, rv = _ref(np.array([0.0]), np.zeros(1), np.array([1.0]), np.array([1.0]), 3, lr=0.1)
    check.value(p, rp)
    check.value(bool(p[0] < 0), True)


@case()
def custom_hyperparameters_are_used(solution):
    out = solution.adam_step(np.array([1.0]), np.array([1.0]), np.zeros(1), np.zeros(1), 2, lr=0.5, beta1=0.5, beta2=0.9, eps=1e-3)
    ref = _ref(np.array([1.0]), np.array([1.0]), np.zeros(1), np.zeros(1), 2, lr=0.5, b1=0.5, b2=0.9, eps=1e-3)
    for a, b in zip(out, ref):
        check.value(a, b)


@case()
def the_inputs_are_not_changed(solution):
    p, g, m, v = np.array([1.0]), np.array([2.0]), np.array([0.1]), np.array([0.2])
    solution.adam_step(p, g, m, v, 2)
    check.value([p[0], g[0], m[0], v[0]], [1.0, 2.0, 0.1, 0.2])


@case(check_type="shape")
def shapes_are_kept(solution):
    p, m, v = solution.adam_step(np.ones((2, 3)), np.ones((2, 3)), np.zeros((2, 3)), np.zeros((2, 3)), 1)
    check.shape(p, (2, 3))
    check.shape(m, (2, 3))
    check.shape(v, (2, 3))


@case(check_type="edge")
def t_of_zero_raises(solution):
    check.raises(lambda: solution.adam_step(np.ones(1), np.ones(1), np.zeros(1), np.zeros(1), 0), ValueError)


@case(check_type="edge")
def a_fractional_t_raises(solution):
    check.raises(lambda: solution.adam_step(np.ones(1), np.ones(1), np.zeros(1), np.zeros(1), 1.5), ValueError)


@case(check_type="edge")
def mismatched_shapes_raise(solution):
    check.raises(lambda: solution.adam_step(np.ones(2), np.ones(3), np.zeros(2), np.zeros(2), 1), ValueError)
