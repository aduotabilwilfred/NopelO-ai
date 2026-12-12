import numpy as np
from nopelo_testing import case, check


@case()
def gelu_at_a_few_points(solution):
    check.value(solution.gelu(np.array([-1.0, 0.0, 1.0])), [-0.15880800939172324, 0.0, 0.8411919906082768])


@case()
def a_tiny_feed_forward(solution):
    out = solution.feed_forward(np.array([[1.0]]), np.array([[1.0, -1.0]]), np.zeros(2), np.array([[1.0], [1.0]]), np.array([0.5]))
    check.value(out, [[0.8411919906082768 + (-0.15880800939172324) + 0.5]])
