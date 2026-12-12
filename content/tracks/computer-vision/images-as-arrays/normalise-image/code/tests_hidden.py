import numpy as np
from nopelo_testing import case, check


@case()
def each_channel_has_its_own_mean_and_std(solution):
    img = np.array([[[255, 0, 51]]])
    out = solution.normalise_image(img, [0.0, 0.5, 0.2], [1.0, 0.5, 0.4])
    check.value(out, [[[1.0]], [[-1.0]], [[0.0]]])


@case(check_type="shape")
def channels_come_first(solution):
    out = solution.normalise_image(np.zeros((2, 5, 3)), [0, 0, 0], [1, 1, 1])
    check.shape(out, (3, 2, 5))


@case()
def pixels_stay_in_place(solution):
    img = np.arange(2 * 3 * 2).reshape(2, 3, 2) * 20
    out = solution.normalise_image(img, [0.0, 0.0], [1.0, 1.0])
    check.value(out[1, 0, 2], img[0, 2, 1] / 255.0)
    check.value(out[0, 1, 0], img[1, 0, 0] / 255.0)


@case()
def matches_a_reference(solution):
    img = np.random.default_rng(0).integers(0, 256, size=(4, 3, 3))
    mean = np.array([0.485, 0.456, 0.406]); std = np.array([0.229, 0.224, 0.225])
    exp = np.stack([(img[:, :, c] / 255.0 - mean[c]) / std[c] for c in range(3)])
    check.value(solution.normalise_image(img, mean, std), exp)


@case()
def full_white_is_one_before_centring(solution):
    check.value(solution.normalise_image(np.full((1, 1, 1), 255), [0.0], [1.0]), [[[1.0]]])


@case()
def the_input_is_not_changed(solution):
    img = np.array([[[10, 20]]])
    solution.normalise_image(img, [0, 0], [1, 1])
    check.value(img, [[[10, 20]]])


@case(check_type="edge")
def a_mean_of_the_wrong_length_raises(solution):
    check.raises(lambda: solution.normalise_image(np.zeros((2, 2, 3)), [0.5], [1, 1, 1]), ValueError)


@case(check_type="edge")
def a_zero_std_raises(solution):
    check.raises(lambda: solution.normalise_image(np.zeros((2, 2, 1)), [0.5], [0.0]), ValueError)


@case(check_type="edge")
def a_2d_image_raises(solution):
    check.raises(lambda: solution.normalise_image(np.zeros((2, 2)), [0.5], [1.0]), ValueError)
