import numpy as np
from nopelo_testing import case, check


@case()
def layer_norm_matches_the_formula(solution):
    r = np.random.default_rng(0); x, g, b = r.normal(2, 3, size=(2, 5, 8)), r.normal(size=8), r.normal(size=8)
    want = g * (x - x.mean(-1, keepdims=True)) / np.sqrt(x.var(-1, keepdims=True) + 1e-5) + b
    check.value(solution.layer_norm_forward(x, g, b)[0], want, rtol=1e-8)


@case()
def epsilon_sits_inside_the_root(solution):
    out, _ = solution.layer_norm_forward(np.array([[1.0, 3.0]]), np.ones(2), np.zeros(2), eps=3.0)
    check.value(out, [[-0.5, 0.5]])


@case()
def tokens_do_not_affect_each_other(solution):
    x = np.random.default_rng(1).normal(size=(1, 3, 6)); y = x.copy(); y[0, 2] *= 50
    f = lambda z: solution.layer_norm_forward(z, np.ones(6), np.zeros(6))[0]
    check.value(f(x)[0, :2], f(y)[0, :2])


@case(check_type="stability")
def a_constant_vector_is_finite(solution):
    check.value(solution.layer_norm_forward(np.full((1, 2, 4), 7.0), np.ones(4), np.zeros(4))[0], np.zeros((1, 2, 4)))


@case()
def mlp_matches_the_formula(solution):
    r = np.random.default_rng(2)
    x, w1, b1, w2, b2 = r.normal(size=(2, 3, 4)), r.normal(size=(4, 16)), r.normal(size=16), r.normal(size=(16, 4)), r.normal(size=4)
    check.value(solution.mlp_forward(x, w1, b1, w2, b2)[0], np.maximum(x @ w1 + b1, 0) @ w2 + b2)


@case(check_type="edge")
def the_input_is_left_alone(solution):
    x = np.random.default_rng(3).normal(size=(1, 2, 4)); keep = x.copy()
    solution.layer_norm_forward(x, np.ones(4), np.zeros(4))
    solution.mlp_forward(x, np.ones((4, 8)), np.zeros(8), np.ones((8, 4)), np.zeros(4))
    check.value(x, keep)


@case(check_type="edge")
def earlier_steps_are_still_in_the_file(solution):
    for name in ["build_vocab", "encode", "decode", "get_batch", "init_params", "embed", "softmax", "attention_forward"]:
        getattr(solution, name)
