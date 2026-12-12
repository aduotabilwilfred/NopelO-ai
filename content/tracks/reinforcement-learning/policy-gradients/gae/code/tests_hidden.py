import numpy as np
from nopelo_testing import case, check


@case()
def lambda_zero_gives_the_td_errors(solution):
    r = np.array([1.0, 0.0, 2.0]); v = np.array([0.5, 1.0, 0.2])
    out = solution.gae_advantages(r, v, 0.7, 0.9, 0.0)
    check.value(out, [1.0 + 0.9 * 1.0 - 0.5, 0.0 + 0.9 * 0.2 - 1.0, 2.0 + 0.9 * 0.7 - 0.2])


@case()
def lambda_one_gives_the_bootstrapped_return_minus_the_value(solution):
    r = np.array([1.0, 2.0, 3.0]); v = np.array([0.5, 1.0, 1.5]); last = 4.0; g = 0.9
    G = [r[0] + g * r[1] + g ** 2 * r[2] + g ** 3 * last, r[1] + g * r[2] + g ** 2 * last, r[2] + g * last]
    out = solution.gae_advantages(r, v, last, g, 1.0)
    check.value(out, np.array(G) - v)


@case()
def gamma_one_lambda_one_is_reward_to_go_minus_value(solution):
    out = solution.gae_advantages(np.array([1.0, 1.0, 1.0]), np.zeros(3), 0.0, 1.0, 1.0)
    check.value(out, [3.0, 2.0, 1.0])


@case()
def the_last_value_bootstraps_the_final_step(solution):
    out = solution.gae_advantages(np.array([1.0]), np.array([2.0]), 10.0, 0.5, 0.9)
    check.value(out, [1.0 + 0.5 * 10.0 - 2.0])


@case()
def gamma_and_lambda_both_decay_the_future(solution):
    r = np.array([0.0, 0.0, 8.0]); v = np.zeros(3)
    out = solution.gae_advantages(r, v, 0.0, 0.5, 0.5)
    check.value(out, [8.0 * 0.25 ** 2, 8.0 * 0.25, 8.0])


@case()
def matches_a_reference(solution):
    rng = np.random.default_rng(0)
    r = rng.normal(size=8); v = rng.normal(size=8); last = 0.3; g, lam = 0.95, 0.9
    nv = np.append(v[1:], last); d = r + g * nv - v
    exp = np.array([sum((g * lam) ** k * d[t + k] for k in range(8 - t)) for t in range(8)])
    check.value(solution.gae_advantages(r, v, last, g, lam), exp)


@case()
def the_inputs_are_not_changed(solution):
    r = np.array([1.0, 2.0]); v = np.array([0.5, 0.5])
    solution.gae_advantages(r, v, 0.0, 0.9, 0.9)
    check.value(r, [1.0, 2.0])
    check.value(v, [0.5, 0.5])


@case(check_type="shape")
def one_advantage_per_step(solution):
    check.shape(solution.gae_advantages(np.ones(6), np.zeros(6), 0.0, 0.9, 0.9), (6,))


@case(check_type="edge")
def a_discount_above_one_raises(solution):
    check.raises(lambda: solution.gae_advantages(np.ones(2), np.zeros(2), 0.0, 1.5, 0.9), ValueError)


@case(check_type="edge")
def values_of_the_wrong_length_raise(solution):
    check.raises(lambda: solution.gae_advantages(np.ones(3), np.zeros(2), 0.0, 0.9, 0.9), ValueError)
