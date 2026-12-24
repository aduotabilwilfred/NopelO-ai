import numpy as np
from nopelo_testing import case, check


@case()
def targets_are_the_next_token(solution):
    x, y = solution.get_batch(np.arange(50), 6, 4, np.random.default_rng(0))
    check.shape(x, (4, 6))
    check.value(y, np.asarray(x) + 1)
