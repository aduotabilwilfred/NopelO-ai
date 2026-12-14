import numpy as np
from nopelo_testing import case, check


@case()
def the_same_data_has_no_drift(solution):
    x = np.random.default_rng(0).normal(size=500)
    check.value(solution.psi(x, x), 0.0, atol=1e-9)
