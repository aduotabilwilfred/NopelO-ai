import numpy as np
from nopelo_testing import case, check


@case()
def the_kernel_is_not_flipped(solution):
    img = np.array([[1.0, 0.0], [0.0, 0.0]])
    check.value(solution.conv2d(img, np.array([[3.0, 0.0], [0.0, 0.0]])), [[3.0]])


@case()
def a_vertical_edge_detector(solution):
    img = np.array([[0.0, 0.0, 9.0, 9.0]] * 3)
    out = solution.conv2d(img, np.array([[-1.0, 1.0]]))
    check.value(out, [[0, 9, 0]] * 3)


@case()
def a_one_by_one_kernel_scales(solution):
    img = np.array([[1.0, 2.0], [3.0, 4.0]])
    check.value(solution.conv2d(img, np.array([[2.0]])), img * 2)


@case()
def a_kernel_the_size_of_the_image_gives_one_number(solution):
    img = np.array([[1.0, 2.0], [3.0, 4.0]])
    check.value(solution.conv2d(img, np.array([[1.0, 1.0], [1.0, 1.0]])), [[10.0]])


@case()
def stride_two_skips_positions(solution):
    img = np.arange(25.0).reshape(5, 5)
    k = np.ones((3, 3))
    out = solution.conv2d(img, k, stride=2)
    check.shape(out, (2, 2))
    check.value(out, [[img[0:3, 0:3].sum(), img[0:3, 2:5].sum()], [img[2:5, 0:3].sum(), img[2:5, 2:5].sum()]])


@case()
def a_non_square_image_and_kernel(solution):
    img = np.arange(12.0).reshape(3, 4)
    k = np.array([[1.0, -1.0, 2.0]])
    expected = np.array([[img[i, j] - img[i, j + 1] + 2 * img[i, j + 2] for j in range(2)] for i in range(3)])
    check.value(solution.conv2d(img, k), expected)


@case()
def matches_a_slow_reference_on_random_data(solution):
    rng = np.random.default_rng(0)
    img = rng.normal(size=(8, 9)); k = rng.normal(size=(3, 2))
    exp = np.array([[np.sum(img[i:i + 3, j:j + 2] * k) for j in range(8)] for i in range(6)])
    check.value(solution.conv2d(img, k), exp)


@case()
def the_inputs_are_not_changed(solution):
    img = np.ones((3, 3)); k = np.ones((2, 2))
    solution.conv2d(img, k)
    check.value(img, np.ones((3, 3)))
    check.value(k, np.ones((2, 2)))


@case(check_type="shape")
def output_shape_formula(solution):
    check.shape(solution.conv2d(np.ones((7, 7)), np.ones((3, 3)), stride=2), (3, 3))
    check.shape(solution.conv2d(np.ones((7, 5)), np.ones((3, 3))), (5, 3))


@case(check_type="edge")
def a_kernel_that_is_too_big_raises(solution):
    check.raises(lambda: solution.conv2d(np.ones((2, 2)), np.ones((3, 3))), ValueError)


@case(check_type="edge")
def a_zero_stride_raises(solution):
    check.raises(lambda: solution.conv2d(np.ones((3, 3)), np.ones((2, 2)), stride=0), ValueError)


@case(check_type="edge")
def a_three_dimensional_image_raises(solution):
    check.raises(lambda: solution.conv2d(np.ones((2, 3, 3)), np.ones((2, 2))), ValueError)
