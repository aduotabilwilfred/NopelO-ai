import numpy as np
from nopelo_testing import case, check


@case()
def a_scale_of_zero_is_unconditional(solution):
    check.value(solution.guided_noise(np.array([1.0, 2.0]), np.array([5.0, 7.0]), 0.0), [1.0, 2.0])


@case()
def a_scale_of_one_is_conditional(solution):
    check.value(solution.guided_noise(np.array([1.0, 2.0]), np.array([5.0, 7.0]), 1.0), [5.0, 7.0])


@case()
def a_large_scale_extrapolates_past_the_conditional(solution):
    check.value(solution.guided_noise(np.array([0.0]), np.array([1.0]), 7.5), [7.5])
    check.value(solution.guided_noise(np.array([2.0]), np.array([1.0]), 3.0), [-1.0])


@case()
def a_fractional_scale_interpolates(solution):
    check.value(solution.guided_noise(np.array([2.0]), np.array([4.0]), 0.25), [2.5])


@case()
def equal_predictions_are_unchanged_by_any_scale(solution):
    v = np.array([0.3, -0.7])
    check.value(solution.guided_noise(v, v, 9.0), v)


@case(check_type="shape")
def images_keep_their_shape(solution):
    check.shape(solution.guided_noise(np.zeros((3, 8, 8)), np.ones((3, 8, 8)), 2.0), (3, 8, 8))


@case()
def the_inputs_are_not_changed(solution):
    u = np.array([1.0]); c = np.array([3.0])
    solution.guided_noise(u, c, 2.0)
    check.value(u, [1.0])
    check.value(c, [3.0])


@case(check_type="edge")
def a_negative_scale_raises(solution):
    check.raises(lambda: solution.guided_noise(np.ones(2), np.ones(2), -0.5), ValueError)


@case(check_type="edge")
def arrays_of_different_shapes_raise(solution):
    check.raises(lambda: solution.guided_noise(np.ones(3), np.ones(1), 1.0), ValueError)


@case(check_type="edge")
def an_infinite_scale_raises(solution):
    check.raises(lambda: solution.guided_noise(np.ones(2), np.ones(2), float("inf")), ValueError)
