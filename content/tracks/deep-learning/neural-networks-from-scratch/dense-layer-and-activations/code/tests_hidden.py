import numpy as np
from nopelo_testing import case, check


X = np.array([[1.0, -2.0], [0.5, 0.5]]); W = np.array([[1.0, 2.0], [3.0, -1.0]]); b = np.array([1.0, 0.0])
Z = np.array([[-4.0, 4.0], [3.0, 0.5]])


@case()
def relu_zeroes_negatives_and_keeps_positives(solution):
    check.value(solution.dense_forward(X, W, b, "relu"), np.maximum(Z, 0))


@case()
def relu_is_not_leaky(solution):
    check.value(solution.dense_forward(np.array([[-1.0]]), np.array([[1.0]]), np.array([0.0]), "relu"), [[0.0]])


@case()
def sigmoid_matches_the_formula(solution):
    check.value(solution.dense_forward(X, W, b, "sigmoid"), 1 / (1 + np.exp(-Z)))


@case()
def tanh_matches_numpy(solution):
    check.value(solution.dense_forward(X, W, b, "tanh"), np.tanh(Z))


@case()
def the_bias_is_added_to_every_row(solution):
    check.value(solution.dense_forward(np.zeros((3, 2)), W, np.array([5.0, -7.0]), "identity"), [[5, -7]] * 3)


@case()
def the_default_activation_is_relu(solution):
    check.value(solution.dense_forward(X, W, b), np.maximum(Z, 0))


@case(check_type="edge")
def sigmoid_is_stable_for_huge_inputs(solution):
    out = solution.dense_forward(np.array([[1000.0], [-1000.0]]), np.array([[1.0]]), np.array([0.0]), "sigmoid")
    check.finite(out)
    check.value(out, [[1.0], [0.0]])


@case()
def the_inputs_are_not_changed(solution):
    Xc, Wc, bc = X.copy(), W.copy(), b.copy()
    solution.dense_forward(Xc, Wc, bc, "relu")
    check.value(Xc, X)
    check.value(Wc, W)
    check.value(bc, b)


@case(check_type="shape")
def output_shape(solution):
    check.shape(solution.dense_forward(np.ones((5, 3)), np.ones((3, 4)), np.zeros(4), "tanh"), (5, 4))


@case(check_type="edge")
def an_unknown_activation_raises(solution):
    check.raises(lambda: solution.dense_forward(X, W, b, "swish"), ValueError)


@case(check_type="edge")
def a_shape_mismatch_raises(solution):
    check.raises(lambda: solution.dense_forward(np.ones((2, 3)), W, b, "relu"), ValueError)


@case(check_type="edge")
def a_wrong_bias_length_raises(solution):
    check.raises(lambda: solution.dense_forward(X, W, np.zeros(1), "relu"), ValueError)
