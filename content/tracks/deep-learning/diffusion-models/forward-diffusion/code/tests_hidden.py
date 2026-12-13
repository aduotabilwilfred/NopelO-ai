import numpy as np
from nopelo_testing import case, check


@case()
def pure_noise_term(solution):
    check.value(solution.q_sample(np.array([0.0]), 1, np.array([1.0]), np.array([0.9, 0.64, 0.5])), [0.6])


@case()
def both_terms_combine(solution):
    ab = np.array([0.9, 0.64, 0.5]); x0 = np.array([2.0, -1.0]); eps = np.array([0.5, 3.0])
    check.value(solution.q_sample(x0, 2, eps, ab), np.sqrt(0.5) * x0 + np.sqrt(0.5) * eps)


@case()
def the_step_zero_is_nearly_the_clean_image(solution):
    ab = np.array([0.9999, 0.5, 0.01])
    out = solution.q_sample(np.array([4.0]), 0, np.array([1.0]), ab)
    check.value(out, [np.sqrt(0.9999) * 4.0 + np.sqrt(0.0001)])


@case()
def the_last_step_is_nearly_pure_noise(solution):
    ab = np.array([0.9, 0.5, 0.0001])
    out = solution.q_sample(np.array([4.0]), 2, np.array([1.0]), ab)
    check.value(out, [np.sqrt(0.0001) * 4.0 + np.sqrt(0.9999)])


@case()
def unit_variance_inputs_keep_unit_variance(solution):
    rng = np.random.default_rng(0)
    x0 = rng.normal(size=200000); eps = rng.normal(size=200000)
    out = solution.q_sample(x0, 1, eps, np.array([0.9, 0.3, 0.1]))
    check.value(float(out.var()), 1.0, atol=0.02)


@case(check_type="shape")
def images_keep_their_shape(solution):
    out = solution.q_sample(np.zeros((3, 4, 4)), 0, np.ones((3, 4, 4)), np.array([0.5]))
    check.shape(out, (3, 4, 4))


@case()
def the_inputs_are_not_changed(solution):
    x0 = np.array([1.0, 2.0]); eps = np.array([0.5, 0.5])
    solution.q_sample(x0, 0, eps, np.array([0.5]))
    check.value(x0, [1, 2])
    check.value(eps, [0.5, 0.5])


@case(check_type="edge")
def a_negative_step_raises(solution):
    check.raises(lambda: solution.q_sample(np.ones(2), -1, np.ones(2), np.array([0.9, 0.5])), ValueError)


@case(check_type="edge")
def a_step_past_the_end_raises(solution):
    check.raises(lambda: solution.q_sample(np.ones(2), 2, np.ones(2), np.array([0.9, 0.5])), ValueError)


@case(check_type="edge")
def noise_of_another_shape_raises(solution):
    check.raises(lambda: solution.q_sample(np.ones(3), 0, np.ones(1), np.array([0.9])), ValueError)
