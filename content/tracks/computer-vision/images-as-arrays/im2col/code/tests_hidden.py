import numpy as np
from nopelo_testing import case, check


@case(check_type="shape")
def the_output_shape(solution):
    check.shape(solution.im2col(np.zeros((3, 6, 5)), 3), (27, 12))
    check.shape(solution.im2col(np.zeros((2, 7, 7)), 3, 2), (18, 9))


@case()
def channels_come_first_inside_a_column(solution):
    x = np.arange(18.0).reshape(2, 3, 3)
    check.value(solution.im2col(x, 2)[:, 0], [0, 1, 3, 4, 9, 10, 12, 13])


@case()
def a_stride_skips_positions_and_scans_row_by_row(solution):
    x = np.arange(25.0).reshape(1, 5, 5)
    out = solution.im2col(x, 3, 2)
    check.shape(out, (9, 4))
    check.value(out[:, 1], [2, 3, 4, 7, 8, 9, 12, 13, 14])
    check.value(out[:, 2], [10, 11, 12, 15, 16, 17, 20, 21, 22])


@case()
def a_wide_image_has_more_columns_across(solution):
    x = np.arange(12.0).reshape(1, 3, 4)
    out = solution.im2col(x, 2)
    check.shape(out, (4, 6))
    check.value(out[:, 1], x[0, 0:2, 1:3].reshape(-1))
    check.value(out[:, 3], x[0, 1:3, 0:2].reshape(-1))


@case()
def a_matrix_product_is_a_convolution(solution):
    rng = np.random.default_rng(0)
    x = rng.normal(size=(2, 6, 5)); w = rng.normal(size=(2, 3, 3))
    out = (w.reshape(-1) @ solution.im2col(x, 3)).reshape(4, 3)
    exp = np.array([[(x[:, i:i + 3, j:j + 3] * w).sum() for j in range(3)] for i in range(4)])
    check.value(out, exp)


@case()
def the_last_window_is_included(solution):
    x = np.arange(16.0).reshape(1, 4, 4)
    out = solution.im2col(x, 2, 2)
    check.value(out[:, 3], [10, 11, 14, 15])


@case()
def a_kernel_the_size_of_the_image_gives_one_column(solution):
    x = np.arange(6.0).reshape(1, 2, 3)
    out = solution.im2col(x, 2)
    check.shape(out, (4, 2))
    check.value(solution.im2col(np.arange(4.0).reshape(1, 2, 2), 2), [[0], [1], [2], [3]])


@case()
def the_input_is_not_changed(solution):
    x = np.arange(9.0).reshape(1, 3, 3)
    solution.im2col(x, 2)
    check.value(x, np.arange(9.0).reshape(1, 3, 3))


@case(check_type="edge")
def a_kernel_larger_than_the_image_raises(solution):
    check.raises(lambda: solution.im2col(np.zeros((1, 3, 3)), 4), ValueError)


@case(check_type="edge")
def a_2d_image_raises(solution):
    check.raises(lambda: solution.im2col(np.zeros((3, 3)), 2), ValueError)
