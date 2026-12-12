import numpy as np
from nopelo_testing import case, check


X = np.array([[1.0, 3.0, 2.0, 0.0], [4.0, 2.0, 1.0, 1.0], [0.0, 0.0, 5.0, 6.0], [1.0, 2.0, 7.0, 8.0]])


@case()
def it_takes_the_maximum_not_the_mean(solution):
    check.value(solution.max_pool2d(np.array([[0.0, 0.0], [0.0, 8.0]]), 2), [[8.0]])


@case()
def negative_values_work(solution):
    check.value(solution.max_pool2d(np.array([[-5.0, -2.0], [-3.0, -9.0]]), 2), [[-2.0]])


@case()
def blocks_do_not_overlap(solution):
    out = solution.max_pool2d(np.arange(16.0).reshape(4, 4), 2)
    check.value(out, [[5, 7], [13, 15]])


@case()
def leftover_edges_are_dropped(solution):
    x = np.arange(25.0).reshape(5, 5)
    out = solution.max_pool2d(x, 2)
    check.shape(out, (2, 2))
    check.value(out, [[6, 8], [16, 18]])


@case()
def a_size_of_one_changes_nothing(solution):
    x = np.arange(6.0).reshape(2, 3)
    check.value(solution.max_pool2d(x, 1), x)


@case()
def backward_sends_the_gradient_to_the_winner(solution):
    dx = solution.max_pool_backward(X, 2, np.array([[1.0, 2.0], [3.0, 4.0]]))
    expected = np.zeros((4, 4))
    expected[1, 0] = 1; expected[1, 1 - 1 + 0] = 1
    expected = np.zeros((4, 4)); expected[1, 0] = 1.0; expected[0, 2] = 2.0; expected[3, 0 + 1] = 3.0; expected[3, 3] = 4.0
    check.value(dx, expected)


@case()
def backward_ties_go_to_the_first_in_row_major_order(solution):
    dx = solution.max_pool_backward(np.array([[5.0, 5.0], [5.0, 5.0]]), 2, np.array([[1.0]]))
    check.value(dx, [[1, 0], [0, 0]])


@case()
def the_gradient_total_is_preserved(solution):
    x = np.random.default_rng(0).normal(size=(6, 6))
    dout = np.random.default_rng(1).normal(size=(3, 3))
    dx = solution.max_pool_backward(x, 2, dout)
    check.value(float(dx.sum()), float(dout.sum()))


@case()
def backward_matches_a_finite_difference(solution):
    x = np.random.default_rng(2).normal(size=(4, 4)); G = np.random.default_rng(3).normal(size=(2, 2))
    dx = solution.max_pool_backward(x, 2, G)
    f = lambda v: float(np.sum(solution.max_pool2d(v, 2) * G))
    num = np.zeros_like(x)
    for idx in np.ndindex(*x.shape):
        a, b = x.copy(), x.copy()
        a[idx] += 1e-6; b[idx] -= 1e-6
        num[idx] = (f(a) - f(b)) / 2e-6
    check.value(dx, num, atol=1e-5)


@case()
def the_inputs_are_not_changed(solution):
    x = X.copy()
    solution.max_pool2d(x, 2)
    solution.max_pool_backward(x, 2, np.ones((2, 2)))
    check.value(x, X)


@case(check_type="shape")
def output_shapes(solution):
    check.shape(solution.max_pool2d(np.ones((6, 8)), 2), (3, 4))
    check.shape(solution.max_pool_backward(np.ones((5, 5)), 2, np.ones((2, 2))), (5, 5))


@case(check_type="edge")
def a_size_larger_than_the_map_raises(solution):
    check.raises(lambda: solution.max_pool2d(np.ones((2, 2)), 3), ValueError)


@case(check_type="edge")
def a_zero_size_raises(solution):
    check.raises(lambda: solution.max_pool2d(np.ones((2, 2)), 0), ValueError)


@case(check_type="edge")
def a_dout_of_the_wrong_shape_raises(solution):
    check.raises(lambda: solution.max_pool_backward(np.ones((4, 4)), 2, np.ones((3, 3))), ValueError)
