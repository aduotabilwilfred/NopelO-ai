import numpy as np
from nopelo_testing import case, check


@case()
def gelu_is_not_relu(solution):
    check.value(float(solution.gelu(-0.5)) < 0, True)
    check.value(solution.gelu(-0.5), -0.15428599017)


@case()
def large_positive_inputs_pass_through(solution):
    check.value(solution.gelu(10.0), 10.0, rtol=1e-6)
    out = solution.gelu(np.array([100.0, 1000.0]))
    check.finite(out)
    check.value(out, [100.0, 1000.0], rtol=1e-6)


@case()
def large_negative_inputs_are_squashed_to_zero(solution):
    out = solution.gelu(np.array([-50.0, -1000.0]))
    check.finite(out)
    check.value(out, [0.0, 0.0], atol=1e-9)


@case()
def gelu_keeps_the_shape(solution):
    check.shape(solution.gelu(np.zeros((2, 3, 4))), (2, 3, 4))


@case()
def feed_forward_matches_the_formula(solution):
    rng = np.random.default_rng(0)
    x, W1, b1, W2, b2 = rng.normal(size=(3, 4)), rng.normal(size=(4, 16)), rng.normal(size=16), rng.normal(size=(16, 4)), rng.normal(size=4)
    h = x @ W1 + b1
    g = 0.5 * h * (1 + np.tanh(np.sqrt(2 / np.pi) * (h + 0.044715 * h ** 3)))
    check.value(solution.feed_forward(x, W1, b1, W2, b2), g @ W2 + b2)


@case()
def tokens_are_processed_independently(solution):
    rng = np.random.default_rng(1)
    x, W1, b1, W2, b2 = rng.normal(size=(4, 4)), rng.normal(size=(4, 8)), rng.normal(size=8), rng.normal(size=(8, 4)), rng.normal(size=4)
    full = solution.feed_forward(x, W1, b1, W2, b2)
    one = solution.feed_forward(x[2:3], W1, b1, W2, b2)
    check.value(full[2:3], one)


@case()
def the_biases_matter(solution):
    x = np.zeros((2, 2))
    out = solution.feed_forward(x, np.zeros((2, 3)), np.array([1.0, 1.0, 1.0]), np.ones((3, 2)), np.array([5.0, 6.0]))
    check.value(out, np.tile(3 * 0.8411919906082768 + np.array([5.0, 6.0]), (2, 1)))


@case()
def the_inputs_are_not_changed(solution):
    x, W1, W2 = np.ones((2, 2)), np.ones((2, 3)), np.ones((3, 2))
    solution.feed_forward(x, W1, np.zeros(3), W2, np.zeros(2))
    check.value(x, np.ones((2, 2)))
    check.value(W1, np.ones((2, 3)))


@case(check_type="shape")
def output_width_follows_w2(solution):
    check.shape(solution.feed_forward(np.ones((5, 4)), np.ones((4, 16)), np.zeros(16), np.ones((16, 6)), np.zeros(6)), (5, 6))


@case(check_type="edge")
def w1_with_the_wrong_input_width_raises(solution):
    check.raises(lambda: solution.feed_forward(np.ones((2, 3)), np.ones((4, 8)), np.zeros(8), np.ones((8, 3)), np.zeros(3)), ValueError)


@case(check_type="edge")
def a_bias_of_the_wrong_size_raises(solution):
    check.raises(lambda: solution.feed_forward(np.ones((2, 3)), np.ones((3, 8)), np.zeros(7), np.ones((8, 3)), np.zeros(3)), ValueError)
