import numpy as np
from nopelo_testing import case, check


@case()
def he_scaling(solution):
    check.value(solution.init_weights(8, 1, "he", np.full((8, 1), 2.0)), np.ones((8, 1)))
