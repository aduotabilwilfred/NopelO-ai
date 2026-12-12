import numpy as np
from nopelo_testing import case, check


@case()
def a_later_step_matches_the_formula(solution):
    g, m, v, t, lr = 0.5, 0.3, 0.02, 4, 0.01
    nm, nv = 0.9 * m + 0.1 * g, 0.999 * v + 0.001 * g * g
    expect = 1.0 - lr * (nm / (1 - 0.9 ** t)) / (np.sqrt(nv / (1 - 0.999 ** t)) + 1e-8)
    x, m2, v2 = solution.adam_step(1.0, g, m, v, t, lr=lr)
    check.value(np.array([x, m2, v2]), [expect, nm, nv])


@case()
def bias_correction_fades_with_t(solution):
    early, _, _ = solution.adam_step(0.0, 1.0, 0.1, 0.001, 1, lr=1.0)
    late, _, _ = solution.adam_step(0.0, 1.0, 0.1, 0.001, 5000, lr=1.0)
    check.value(abs(early) != abs(late), True)


@case()
def the_sign_follows_the_gradient(solution):
    x, _, _ = solution.adam_step(np.zeros(2), np.array([1.0, -1.0]), np.zeros(2), np.zeros(2), 1, lr=0.1)
    check.value(x, [-0.1, 0.1], rtol=1e-5)


@case()
def a_zero_gradient_with_no_history_stays_put(solution):
    x, m, v = solution.adam_step(np.array([2.0]), np.zeros(1), np.zeros(1), np.zeros(1), 1)
    check.value(x, [2.0])
    check.finite(x)


@case()
def inputs_are_not_changed(solution):
    x, g, m, v = np.array([1.0]), np.array([2.0]), np.array([0.1]), np.array([0.2])
    solution.adam_step(x, g, m, v, 3)
    check.value(np.array([x[0], m[0], v[0]]), [1.0, 0.1, 0.2])


@case(check_type="shape")
def keeps_the_shape(solution):
    out = solution.adam_step(np.ones((2, 3)), np.ones((2, 3)), np.zeros((2, 3)), np.zeros((2, 3)), 1)
    for a in out:
        check.shape(a, (2, 3))


@case(check_type="edge")
def step_zero_raises(solution):
    check.raises(lambda: solution.adam_step(1.0, 1.0, 0.0, 0.0, 0), ValueError)
