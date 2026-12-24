import numpy as np
from nopelo_testing import case, check


@case()
def one_token_passes_values_through(solution):
    qkv = np.hstack([np.zeros((2, 4)), 2 * np.eye(2)])
    _, cache = solution.attention_forward(np.array([[[1.0, 3.0]]]), qkv, np.eye(2), 1)
    dx, dqkv, dproj = solution.attention_backward(np.array([[[1.0, 1.0]]]), cache)
    check.value(dx, [[[2.0, 2.0]]])
    check.value(dproj, [[2.0, 2.0], [6.0, 6.0]])
