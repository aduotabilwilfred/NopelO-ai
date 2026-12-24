import numpy as np
from nopelo_testing import case, check


@case()
def mlp_on_one_number(solution):
    out, cache = solution.mlp_forward(np.array([[[2.0]]]), np.array([[3.0]]), np.array([1.0]), np.array([[5.0]]), np.array([0.0]))
    dx, dw1, db1, dw2, db2 = solution.mlp_backward(np.ones((1, 1, 1)), cache)
    check.value([float(np.sum(g)) for g in (dx, dw1, db1, dw2, db2)], [15.0, 10.0, 5.0, 7.0, 1.0])


@case()
def norm_bias_gradient_is_a_sum(solution):
    x = np.random.default_rng(0).normal(size=(2, 3, 4))
    _, cache = solution.layer_norm_forward(x, np.ones(4), np.zeros(4))
    check.value(solution.layer_norm_backward(np.ones((2, 3, 4)), cache)[2], [6.0] * 4)
