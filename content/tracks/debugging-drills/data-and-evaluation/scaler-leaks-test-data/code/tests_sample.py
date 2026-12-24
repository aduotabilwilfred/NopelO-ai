import numpy as np
from nopelo_testing import case, check


@case()
def train_comes_out_standardised(solution):
    tr, te = solution.standardise_split([[0.0], [2.0]], [[5.0]])
    check.value(tr[:, 0], [-1.0, 1.0])
    check.value(te[:, 0], [4.0])
