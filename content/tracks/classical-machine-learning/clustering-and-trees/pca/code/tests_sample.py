import numpy as np
from nopelo_testing import case, check


@case()
def points_on_a_line(solution):
    X = np.array([[1.0, 2.0], [3.0, 4.0], [5.0, 6.0]])
    Z, ratio = solution.pca(X, 1)
    check.value(Z, [[-2.8284271247461903], [0.0], [2.8284271247461903]])
    check.value(ratio, [1.0])
