import numpy as np
from nopelo_testing import case, check


L1 = [(np.array([[1.0, -1.0], [1.0, 1.0]]), np.zeros(2)), (np.array([[1.0], [-2.0]]), np.array([0.5]))]


@case()
def a_batch_is_many_examples(solution):
    X = np.array([[1.0, 2.0], [-1.0, 0.0], [0.0, -3.0]])
    check.value(solution.mlp_forward(X, L1), [[1.5], [-1.5], [0.5]])


@case()
def the_last_layer_stays_linear(solution):
    layers = [(np.array([[1.0]]), np.array([0.0])), (np.array([[-1.0]]), np.array([0.0]))]
    check.value(solution.mlp_forward(np.array([[2.0]]), layers), [[-2.0]])


@case()
def hidden_layers_have_a_relu(solution):
    layers = [(np.array([[1.0]]), np.array([0.0])), (np.array([[1.0]]), np.array([0.0]))]
    check.value(solution.mlp_forward(np.array([[-5.0]]), layers), [[0.0]])


@case()
def one_layer_is_just_a_linear_map(solution):
    check.value(solution.mlp_forward(np.array([[1.0, 2.0]]), [(np.array([[1.0], [1.0]]), np.array([-10.0]))]), [[-7.0]])


@case()
def every_layer_adds_its_bias(solution):
    layers = [(np.zeros((1, 2)), np.array([1.0, 2.0])), (np.array([[1.0], [1.0]]), np.array([10.0]))]
    check.value(solution.mlp_forward(np.array([[7.0]]), layers), [[13.0]])


@case()
def three_layers_match_a_manual_computation(solution):
    rng = np.random.default_rng(0)
    layers = [(rng.normal(size=(3, 4)), rng.normal(size=4)), (rng.normal(size=(4, 4)), rng.normal(size=4)), (rng.normal(size=(4, 2)), rng.normal(size=2))]
    X = rng.normal(size=(5, 3))
    h = np.maximum(X @ layers[0][0] + layers[0][1], 0)
    h = np.maximum(h @ layers[1][0] + layers[1][1], 0)
    check.value(solution.mlp_forward(X, layers), h @ layers[2][0] + layers[2][1])


@case()
def the_inputs_are_not_changed(solution):
    X = np.array([[1.0, 2.0]])
    Xc = X.copy()
    solution.mlp_forward(Xc, L1)
    check.value(Xc, X)
    check.value(L1[0][0], [[1, -1], [1, 1]])


@case(check_type="shape")
def output_shape(solution):
    check.shape(solution.mlp_forward(np.ones((6, 2)), L1), (6, 1))


@case(check_type="edge")
def no_layers_raises(solution):
    check.raises(lambda: solution.mlp_forward(np.ones((1, 2)), []), ValueError)


@case(check_type="edge")
def mismatched_layers_raise(solution):
    bad = [(np.ones((2, 3)), np.zeros(3)), (np.ones((2, 1)), np.zeros(1))]
    check.raises(lambda: solution.mlp_forward(np.ones((1, 2)), bad), ValueError)


@case(check_type="edge")
def a_vector_input_raises(solution):
    check.raises(lambda: solution.mlp_forward(np.ones(2), L1), ValueError)
