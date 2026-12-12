import numpy as np
from nopelo_testing import case, check


@case()
def the_worked_example(solution):
    y = np.array([1, 1, 1, 1, 1, 0, 0, 0, 0, 0])
    p = np.array([1, 1, 1, 0, 0, 1, 0, 0, 0, 0])
    check.value(solution.classification_metrics(y, p), [0.7, 0.75, 0.6, 2 * 0.75 * 0.6 / 1.35])
