import numpy as np
from nopelo_testing import case, check


@case()
def endpoints(solution):
    f = solution.warmup_cosine_lr
    check.value([f(0, 100, 1.0, 10), f(9, 100, 1.0, 10), f(99, 100, 1.0, 10)], [0.1, 1.0, 0.0], atol=1e-9)
