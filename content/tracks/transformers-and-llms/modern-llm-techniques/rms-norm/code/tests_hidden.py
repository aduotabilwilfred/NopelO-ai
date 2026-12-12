import numpy as np
from nopelo_testing import case, check


@case()
def every_row_ends_up_with_rms_one(solution):
    x = np.random.default_rng(0).normal(size=(5, 6)) * 4 + 3
    out = solution.rms_norm(x, np.ones(6))
    check.value(np.sqrt((out ** 2).mean(axis=1)), np.ones(5), atol=1e-4)


@case()
def the_mean_is_not_subtracted(solution):
    out = solution.rms_norm(np.array([[2.0, 2.0, 2.0, 2.0]]), np.ones(4))
    check.value(out, np.ones((1, 4)), atol=1e-5)


@case()
def the_gain_scales_each_feature(solution):
    x = np.array([[1.0, -1.0]])
    out = solution.rms_norm(x, np.array([2.0, 3.0]))
    check.value(out, [[2.0, -3.0]], atol=1e-5)


@case()
def rows_are_independent(solution):
    x = np.array([[1.0, 2.0, 3.0], [100.0, 200.0, 300.0]])
    out = solution.rms_norm(x, np.ones(3))
    check.value(out[0], out[1], atol=1e-5)


@case()
def epsilon_is_inside_the_square_root(solution):
    out = solution.rms_norm(np.array([[1.0, 1.0]]), np.ones(2), eps=3.0)
    check.value(out, [[0.5, 0.5]])


@case(check_type="edge")
def an_all_zero_row_stays_finite(solution):
    out = solution.rms_norm(np.zeros((2, 3)), np.ones(3))
    check.finite(out)
    check.value(out, np.zeros((2, 3)))


@case()
def scaling_the_input_does_not_change_the_output(solution):
    x = np.random.default_rng(1).normal(size=(3, 4))
    check.value(solution.rms_norm(x * 7, np.ones(4)), solution.rms_norm(x, np.ones(4)), atol=1e-4)


@case()
def the_inputs_are_not_changed(solution):
    x = np.array([[1.0, 2.0]]); g = np.array([1.0, 1.0])
    solution.rms_norm(x, g)
    check.value(x, [[1, 2]])
    check.value(g, [1, 1])


@case(check_type="shape")
def output_shape(solution):
    check.shape(solution.rms_norm(np.ones((4, 5)), np.ones(5)), (4, 5))


@case(check_type="edge")
def a_gain_of_the_wrong_length_raises(solution):
    check.raises(lambda: solution.rms_norm(np.ones((2, 3)), np.ones(1)), ValueError)


@case(check_type="edge")
def a_three_dimensional_input_raises(solution):
    check.raises(lambda: solution.rms_norm(np.ones((2, 2, 3)), np.ones(3)), ValueError)


@case(check_type="edge")
def a_vector_input_raises(solution):
    check.raises(lambda: solution.rms_norm(np.ones(3), np.ones(3)), ValueError)
