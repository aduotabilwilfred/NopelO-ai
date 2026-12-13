import numpy as np
from nopelo_testing import case, check


@case()
def it_inverts_the_forward_step(solution):
    rng = np.random.default_rng(0)
    ab = np.array([0.95, 0.7, 0.3, 0.05]); x0 = rng.normal(size=(2, 3)); eps = rng.normal(size=(2, 3))
    for t in range(4):
        xt = np.sqrt(ab[t]) * x0 + np.sqrt(1 - ab[t]) * eps
        check.value(solution.predict_x0(xt, t, eps, ab), x0)


@case()
def a_wrong_noise_guess_gives_a_wrong_image(solution):
    ab = np.array([0.64])
    out = solution.predict_x0(np.array([1.0]), 0, np.array([-1.0]), ab)
    check.value(out, [(1.0 + 0.6) / 0.8])


@case()
def zero_predicted_noise_just_rescales(solution):
    check.value(solution.predict_x0(np.array([2.0, -4.0]), 0, np.zeros(2), np.array([0.25])), [4.0, -8.0])


@case()
def the_noise_term_is_subtracted_not_added(solution):
    check.value(solution.predict_x0(np.array([0.0]), 0, np.array([1.0]), np.array([0.36])), [-0.8 / 0.6])


@case()
def division_uses_the_square_root_not_the_value(solution):
    check.value(solution.predict_x0(np.array([1.0]), 0, np.array([0.0]), np.array([0.25])), [2.0])


@case(check_type="shape")
def the_shape_is_kept(solution):
    check.shape(solution.predict_x0(np.zeros((3, 4, 4)), 0, np.zeros((3, 4, 4)), np.array([0.5])), (3, 4, 4))


@case()
def the_inputs_are_not_changed(solution):
    xt = np.array([1.0, 2.0]); e = np.array([0.1, 0.2])
    solution.predict_x0(xt, 0, e, np.array([0.5]))
    check.value(xt, [1, 2])
    check.value(e, [0.1, 0.2])


@case(check_type="edge")
def a_negative_step_raises(solution):
    check.raises(lambda: solution.predict_x0(np.ones(2), -1, np.ones(2), np.array([0.9, 0.5])), ValueError)


@case(check_type="edge")
def a_zero_alpha_bar_raises(solution):
    check.raises(lambda: solution.predict_x0(np.ones(2), 0, np.ones(2), np.array([0.0])), ValueError)


@case(check_type="edge")
def shapes_that_differ_raise(solution):
    check.raises(lambda: solution.predict_x0(np.ones(3), 0, np.ones(1), np.array([0.5])), ValueError)
