import numpy as np
from nopelo_testing import case, check


def _ref(xt, t, e, z, betas):
    a = 1 - betas; ab = np.cumprod(a)
    m = (xt - betas[t] / np.sqrt(1 - ab[t]) * e) / np.sqrt(a[t])
    return m if t == 0 else m + np.sqrt(betas[t]) * z


@case()
def matches_a_reference_at_a_middle_step(solution):
    rng = np.random.default_rng(0)
    betas = np.linspace(0.01, 0.2, 6); xt = rng.normal(size=(2, 3)); e = rng.normal(size=(2, 3)); z = rng.normal(size=(2, 3))
    check.value(solution.ddpm_step(xt, 3, e, z, betas), _ref(xt, 3, e, z, betas))


@case()
def no_noise_is_added_at_the_last_step(solution):
    betas = np.array([0.1, 0.2]); xt = np.array([1.0]); e = np.array([0.5])
    a = solution.ddpm_step(xt, 0, e, np.array([0.0]), betas)
    b = solution.ddpm_step(xt, 0, e, np.array([100.0]), betas)
    check.value(a, b)


@case()
def fresh_noise_is_added_at_other_steps_with_scale_sqrt_beta(solution):
    betas = np.array([0.1, 0.25]); xt = np.zeros(1); e = np.zeros(1)
    a = solution.ddpm_step(xt, 1, e, np.array([0.0]), betas)
    b = solution.ddpm_step(xt, 1, e, np.array([2.0]), betas)
    check.value(b - a, [2.0 * 0.5])


@case()
def the_noise_prediction_is_subtracted_with_the_right_weight(solution):
    betas = np.array([0.19]); xt = np.array([0.0]); e = np.array([1.0])
    out = solution.ddpm_step(xt, 0, e, np.zeros(1), betas)
    check.value(out, [-(0.19 / np.sqrt(1 - 0.81)) / 0.9])


@case()
def the_scale_uses_the_single_step_alpha(solution):
    betas = np.array([0.1, 0.36])
    out = solution.ddpm_step(np.array([1.0]), 1, np.zeros(1), np.zeros(1), betas)
    check.value(out, [1.0 / np.sqrt(0.64)])


@case(check_type="shape")
def the_shape_is_kept(solution):
    out = solution.ddpm_step(np.zeros((3, 4, 4)), 2, np.zeros((3, 4, 4)), np.zeros((3, 4, 4)), np.linspace(0.01, 0.1, 5))
    check.shape(out, (3, 4, 4))


@case()
def the_inputs_are_not_changed(solution):
    xt = np.array([1.0]); e = np.array([0.5]); z = np.array([0.1]); b = np.array([0.1, 0.2])
    solution.ddpm_step(xt, 1, e, z, b)
    check.value(xt, [1.0])
    check.value(b, [0.1, 0.2])


@case(check_type="edge")
def a_negative_step_raises(solution):
    check.raises(lambda: solution.ddpm_step(np.ones(1), -1, np.ones(1), np.ones(1), np.array([0.1, 0.2])), ValueError)


@case(check_type="edge")
def a_noise_array_of_another_shape_raises(solution):
    check.raises(lambda: solution.ddpm_step(np.ones(3), 0, np.ones(3), np.ones(1), np.array([0.1])), ValueError)


@case(check_type="edge")
def betas_of_one_or_more_raise(solution):
    check.raises(lambda: solution.ddpm_step(np.ones(1), 0, np.ones(1), np.ones(1), np.array([1.0])), ValueError)
