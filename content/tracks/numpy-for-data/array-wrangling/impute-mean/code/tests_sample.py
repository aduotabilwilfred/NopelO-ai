import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    X = np.array([[1.0, np.nan], [3.0, 4.0], [np.nan, 8.0]])
    check.value(solution.impute_mean(X), [[1.0, 6.0], [3.0, 4.0], [2.0, 8.0]])
