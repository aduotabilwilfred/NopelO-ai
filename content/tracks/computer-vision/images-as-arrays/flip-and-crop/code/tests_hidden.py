import numpy as np
from nopelo_testing import case, check


@case()
def no_flip_is_a_plain_crop(solution):
    img = np.arange(9).reshape(1, 3, 3)
    check.value(solution.flip_and_crop(img, False, 1, 0, 2), [[[3, 4], [6, 7]]])


@case()
def the_flip_is_applied_to_the_crop_not_the_whole_image(solution):
    img = np.arange(9).reshape(1, 3, 3)
    check.value(solution.flip_and_crop(img, True, 0, 0, 2), [[[1, 0], [4, 3]]])


@case()
def the_flip_is_horizontal_not_vertical(solution):
    img = np.arange(12).reshape(1, 3, 4)
    check.value(solution.flip_and_crop(img, True, 0, 0, 3), [[[2, 1, 0], [6, 5, 4], [10, 9, 8]]])


@case()
def channels_are_not_reordered(solution):
    img = np.arange(18).reshape(2, 3, 3)
    out = solution.flip_and_crop(img, True, 1, 1, 2)
    check.value(out[0], [[5, 4], [8, 7]])
    check.value(out[1], [[14, 13], [17, 16]])


@case()
def top_is_the_row_and_left_is_the_column(solution):
    img = np.arange(20).reshape(1, 4, 5)
    check.value(solution.flip_and_crop(img, False, 2, 1, 2), [[[11, 12], [16, 17]]])


@case()
def size_is_a_width_not_an_end_index(solution):
    img = np.arange(25).reshape(1, 5, 5)
    check.value(solution.flip_and_crop(img, False, 2, 2, 2), [[[12, 13], [17, 18]]])


@case()
def the_result_is_a_copy(solution):
    img = np.arange(9).reshape(1, 3, 3)
    out = solution.flip_and_crop(img, False, 0, 0, 2)
    out[...] = 99
    check.value(img, np.arange(9).reshape(1, 3, 3))


@case(check_type="shape")
def the_crop_has_the_requested_size(solution):
    check.shape(solution.flip_and_crop(np.zeros((3, 8, 9)), True, 2, 3, 5), (3, 5, 5))


@case(check_type="edge")
def a_window_past_the_edge_raises(solution):
    check.raises(lambda: solution.flip_and_crop(np.zeros((1, 3, 3)), False, 2, 0, 2), ValueError)


@case(check_type="edge")
def a_negative_corner_raises(solution):
    check.raises(lambda: solution.flip_and_crop(np.zeros((1, 4, 4)), False, -1, 0, 2), ValueError)


@case(check_type="edge")
def a_zero_size_raises(solution):
    check.raises(lambda: solution.flip_and_crop(np.zeros((1, 4, 4)), False, 0, 0, 0), ValueError)
