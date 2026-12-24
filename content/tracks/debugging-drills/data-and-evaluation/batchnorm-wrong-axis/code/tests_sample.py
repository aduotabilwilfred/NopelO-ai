import numpy as np
from nopelo_testing import case, check


@case()
def each_feature_is_standardised(solution):
    x = np.array([[1.0, 10.0], [3.0, 30.0], [5.0, 20.0]])
    out = solution.batch_norm(x, np.ones(2), np.zeros(2))
    check.value(out.mean(axis=0), [0.0, 0.0], atol=1e-6)
