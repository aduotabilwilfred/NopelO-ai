import numpy as np
from nopelo_testing import case, check


@case()
def layer_norm_on_one_vector(solution):
    out, _ = solution.layer_norm_forward(np.array([[[1.0, 3.0]]]), np.ones(2), np.zeros(2), eps=0.0)
    check.value(out, [[[-1.0, 1.0]]])


@case()
def mlp_drops_negative_hidden_values(solution):
    out, _ = solution.mlp_forward(np.array([[[2.0]]]), np.array([[1.0, -1.0]]), np.zeros(2), np.array([[1.0], [1.0]]), np.array([0.5]))
    check.value(out, [[[2.5]]])
