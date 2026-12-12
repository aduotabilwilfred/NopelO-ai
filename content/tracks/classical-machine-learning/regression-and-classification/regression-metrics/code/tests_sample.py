import numpy as np
from nopelo_testing import case, check


@case()
def three_predictions(solution):
    mse, mae, r2 = solution.regression_metrics(np.array([3.0, 5.0, 7.0]), np.array([2.0, 5.0, 9.0]))
    check.value(mse, 5 / 3)
    check.value(mae, 1.0)
    check.value(r2, 0.375)
