import numpy as np
from nopelo_testing import case, check


@case()
def rows_sum_to_one(solution):
    probs, _ = solution.predict([[1.0, 2.0, 3.0], [0.0, 0.0, 0.0]])
    check.value(probs.sum(axis=1), [1.0, 1.0])
