import numpy as np
from nopelo_testing import case, check


def _num_grad(f, A, eps=1e-6):
    g = np.zeros_like(A)
    for idx in np.ndindex(*A.shape):
        a, b = A.copy(), A.copy()
        a[idx] += eps
        b[idx] -= eps
        g[idx] = (f(a) - f(b)) / (2 * eps)
    return g


@case()
def matches_finite_differences(solution):
    rng = np.random.default_rng(0)
    X = rng.normal(size=(4, 3)); W = rng.normal(size=(3, 2)); b = rng.normal(size=2); G = rng.normal(size=(4, 2))
    loss = lambda X_, W_, b_: float(np.sum((X_ @ W_ + b_) * G))
    dX, dW, db = solution.dense_backward(X, W, G)
    check.value(dX, _num_grad(lambda a: loss(a, W, b), X), atol=1e-5)
    check.value(dW, _num_grad(lambda a: loss(X, a, b), W), atol=1e-5)
    check.value(db, _num_grad(lambda a: loss(X, W, a), b), atol=1e-5)


@case()
def a_square_weight_matrix_still_needs_the_transpose(solution):
    W = np.array([[1.0, 2.0], [3.0, 4.0]])
    dX, _, _ = solution.dense_backward(np.eye(2), W, np.array([[1.0, 0.0], [0.0, 1.0]]))
    check.value(dX, W.T)


@case()
def the_bias_gradient_sums_over_the_batch(solution):
    _, _, db = solution.dense_backward(np.ones((3, 1)), np.ones((1, 2)), np.array([[1.0, 2.0], [3.0, 4.0], [5.0, 6.0]]))
    check.value(db, [9, 12])


@case()
def the_weight_gradient_is_not_averaged(solution):
    _, dW, _ = solution.dense_backward(np.array([[1.0], [1.0]]), np.array([[1.0]]), np.array([[2.0], [2.0]]))
    check.value(dW, [[4.0]])


@case()
def relu_backward_passes_gradient_where_positive(solution):
    check.value(solution.relu_backward(np.array([[-1.0, 2.0, 3.0]]), np.array([[5.0, 6.0, 7.0]])), [[0, 6, 7]])


@case()
def relu_backward_blocks_at_exactly_zero(solution):
    check.value(solution.relu_backward(np.array([0.0, 1.0]), np.array([4.0, 4.0])), [0.0, 4.0])


@case()
def relu_backward_scales_by_the_incoming_gradient(solution):
    check.value(solution.relu_backward(np.array([2.0, 2.0]), np.array([-3.0, 0.5])), [-3.0, 0.5])


@case()
def backward_through_relu_then_dense_matches_finite_differences(solution):
    rng = np.random.default_rng(1)
    X = rng.normal(size=(5, 3)); W = rng.normal(size=(3, 2)); b = rng.normal(size=2); G = rng.normal(size=(5, 2))
    loss = lambda W_: float(np.sum(np.maximum(X @ W_ + b, 0) * G))
    dz = solution.relu_backward(X @ W + b, G)
    _, dW, _ = solution.dense_backward(X, W, dz)
    check.value(dW, _num_grad(loss, W), atol=1e-5)


@case()
def the_inputs_are_not_changed(solution):
    X = np.array([[1.0, 2.0]]); W = np.array([[1.0], [1.0]]); dout = np.array([[1.0]])
    solution.dense_backward(X, W, dout)
    check.value(X, [[1, 2]])
    check.value(W, [[1], [1]])
    check.value(dout, [[1]])


@case(check_type="shape")
def gradient_shapes(solution):
    dX, dW, db = solution.dense_backward(np.ones((6, 3)), np.ones((3, 4)), np.ones((6, 4)))
    check.shape(dX, (6, 3))
    check.shape(dW, (3, 4))
    check.shape(db, (4,))


@case(check_type="edge")
def a_dout_of_the_wrong_shape_raises(solution):
    check.raises(lambda: solution.dense_backward(np.ones((2, 3)), np.ones((3, 4)), np.ones((2, 3))), ValueError)


@case(check_type="edge")
def relu_shapes_must_match(solution):
    check.raises(lambda: solution.relu_backward(np.ones((2, 2)), np.ones((2, 1))), ValueError)
