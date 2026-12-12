import numpy as np
from nopelo_testing import case, check


@case()
def one_token(solution):
    check.value(solution.layer_norm(np.array([[1.0, 3.0, 5.0, 7.0]]), np.ones(4), np.zeros(4)), [[-1.3416355, -0.4472118, 0.4472118, 1.3416355]], rtol=1e-4)


@case()
def a_constant_token_becomes_beta(solution):
    out = solution.layer_norm(np.array([[2.0, 2.0, 2.0]]), np.ones(3), np.array([0.5, 0.5, 0.5]))
    check.finite(out)
    check.value(out, [[0.5, 0.5, 0.5]])
