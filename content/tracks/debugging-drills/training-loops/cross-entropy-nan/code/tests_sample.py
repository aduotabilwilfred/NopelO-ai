import numpy as np
from nopelo_testing import case, check


@case()
def a_small_example(solution):
    z = np.array([[2.0, 0.0], [0.0, 1.0]]); y = np.array([0, 1])
    p = np.exp(z) / np.exp(z).sum(1, keepdims=True)
    check.value(solution.cross_entropy_from_logits(z, y), -np.mean(np.log(p[[0, 1], y])))
