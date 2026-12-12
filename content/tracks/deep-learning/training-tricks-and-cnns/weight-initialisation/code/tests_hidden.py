import numpy as np
from nopelo_testing import case, check


@case()
def xavier_uses_both_fans(solution):
    z = np.ones((3, 5))
    check.value(solution.init_weights(3, 5, "xavier", z), np.full((3, 5), 0.5))


@case()
def lecun_uses_only_fan_in(solution):
    check.value(solution.init_weights(4, 9, "lecun", np.ones((4, 9))), np.full((4, 9), 0.5))


@case()
def he_uses_fan_in_not_fan_out(solution):
    check.value(solution.init_weights(2, 50, "he", np.ones((2, 50))), np.ones((2, 50)))


@case()
def the_scale_is_a_standard_deviation_not_a_variance(solution):
    check.value(solution.init_weights(100, 3, "he", np.ones((100, 3))), np.full((100, 3), np.sqrt(0.02)))


@case()
def the_draws_keep_their_signs_and_ratios(solution):
    z = np.array([[1.0, -2.0], [0.5, 4.0]])
    check.value(solution.init_weights(2, 2, "he", z), z)


@case()
def a_large_sample_has_about_the_right_spread(solution):
    z = np.random.default_rng(0).normal(size=(400, 300))
    W = solution.init_weights(400, 300, "he", z)
    check.value(float(W.std()), np.sqrt(2 / 400), rtol=0.02)


@case()
def z_is_not_changed(solution):
    z = np.ones((4, 2))
    solution.init_weights(4, 2, "he", z)
    check.value(z, np.ones((4, 2)))


@case(check_type="shape")
def output_shape(solution):
    check.shape(solution.init_weights(4, 6, "xavier", np.zeros((4, 6))), (4, 6))


@case(check_type="edge")
def an_unknown_scheme_raises(solution):
    check.raises(lambda: solution.init_weights(2, 2, "magic", np.ones((2, 2))), ValueError)


@case(check_type="edge")
def a_wrong_shape_raises(solution):
    check.raises(lambda: solution.init_weights(2, 3, "he", np.ones((3, 2))), ValueError)


@case(check_type="edge")
def a_zero_fan_raises(solution):
    check.raises(lambda: solution.init_weights(0, 2, "he", np.ones((0, 2))), ValueError)
