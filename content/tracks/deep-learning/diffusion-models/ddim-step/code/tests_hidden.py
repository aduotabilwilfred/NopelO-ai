import numpy as np
from nopelo_testing import case, check


@case()
def the_first_step_returns_the_clean_estimate(solution):
    out = solution.ddim_step(np.array([0.8]), 0, np.array([0.3]), np.array([0.64, 0.2]))
    check.value(out, [(0.8 - 0.6 * 0.3) / 0.8])


@case()
def the_true_noise_reproduces_the_previous_noisy_image(solution):
    rng = np.random.default_rng(0)
    ab = np.array([0.95, 0.7, 0.3, 0.05]); x0 = rng.normal(size=4); eps = rng.normal(size=4)
    xt = np.sqrt(ab[3]) * x0 + np.sqrt(1 - ab[3]) * eps
    exp = np.sqrt(ab[2]) * x0 + np.sqrt(1 - ab[2]) * eps
    check.value(solution.ddim_step(xt, 3, eps, ab), exp)


@case()
def the_predicted_noise_is_reused_for_the_re_noising(solution):
    ab = np.array([0.81, 0.25])
    a = solution.ddim_step(np.array([1.0]), 1, np.array([0.0]), ab)
    b = solution.ddim_step(np.array([1.0]), 1, np.array([1.0]), ab)
    x0b = (1.0 - np.sqrt(0.75)) / 0.5
    check.value(b, [np.sqrt(0.81) * x0b + np.sqrt(0.19)])
    check.value(a, [np.sqrt(0.81) * (1.0 / 0.5)])


@case()
def it_is_deterministic(solution):
    args = (np.array([1.0, 2.0]), 2, np.array([0.1, -0.2]), np.array([0.9, 0.5, 0.2]))
    check.value(solution.ddim_step(*args), solution.ddim_step(*args))


@case()
def the_previous_level_is_the_earlier_step(solution):
    ab = np.array([0.9, 0.6, 0.1])
    out = solution.ddim_step(np.array([0.0]), 2, np.array([0.0]), ab)
    check.value(out, [0.0])
    out = solution.ddim_step(np.array([1.0]), 2, np.array([0.0]), ab)
    check.value(out, [np.sqrt(0.6) * (1.0 / np.sqrt(0.1))])


@case(check_type="shape")
def the_shape_is_kept(solution):
    check.shape(solution.ddim_step(np.zeros((3, 4, 4)), 1, np.zeros((3, 4, 4)), np.array([0.9, 0.5])), (3, 4, 4))


@case()
def the_inputs_are_not_changed(solution):
    xt = np.array([1.0]); e = np.array([0.5])
    solution.ddim_step(xt, 1, e, np.array([0.9, 0.5]))
    check.value(xt, [1.0])
    check.value(e, [0.5])


@case(check_type="edge")
def a_negative_step_raises(solution):
    check.raises(lambda: solution.ddim_step(np.ones(1), -1, np.ones(1), np.array([0.9, 0.5])), ValueError)


@case(check_type="edge")
def a_non_positive_alpha_bar_raises(solution):
    check.raises(lambda: solution.ddim_step(np.ones(1), 0, np.ones(1), np.array([0.0, 0.5])), ValueError)
