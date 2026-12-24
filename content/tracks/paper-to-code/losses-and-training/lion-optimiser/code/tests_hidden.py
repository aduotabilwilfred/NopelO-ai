import numpy as np
from nopelo_testing import case, check


@case()
def direction_uses_the_old_momentum_and_beta1(solution):
    # 0.9 * 1 + 0.1 * -8.5 = 0.05 > 0, while the updated momentum would flip the sign.
    w, m = solution.lion_step([0.0], [-8.5], [1.0], 1.0, beta1=0.9, beta2=0.5)
    check.value(w, [-1.0])
    check.value(m, [-3.75])


@case()
def several_steps_match_the_equations(solution):
    r = np.random.default_rng(0); w, m = r.normal(size=5), np.zeros(5); a, b = w.copy(), m.copy()
    for _ in range(20):
        g = r.normal(size=5)
        a, b = a - 0.01 * (np.sign(0.9 * b + 0.1 * g) + 0.3 * a), 0.99 * b + 0.01 * g
        w, m = solution.lion_step(w, g, m, 0.01, weight_decay=0.3)
    check.value(w, a)
    check.value(m, b)


@case()
def decay_is_added_after_the_sign(solution):
    check.value(solution.lion_step([10.0], [1.0], [0.0], 0.1, weight_decay=0.5)[0], [9.4])


@case(check_type="edge")
def nothing_moves_without_a_signal(solution):
    check.value(solution.lion_step([2.0], [0.0], [0.0], 0.1)[0], [2.0])


@case(check_type="edge")
def the_inputs_are_left_alone(solution):
    w, g, m = np.ones(2), np.ones(2), np.ones(2)
    solution.lion_step(w, g, m, 0.1)
    check.value([w, m], [[1.0, 1.0], [1.0, 1.0]])
