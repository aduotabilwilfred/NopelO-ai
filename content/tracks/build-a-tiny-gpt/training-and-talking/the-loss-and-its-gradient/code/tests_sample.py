import numpy as np
from nopelo_testing import case, check


@case()
def even_scores_cost_log_v(solution):
    loss, d = solution.cross_entropy(np.zeros((1, 1, 4)), np.array([[2]]))
    check.value(loss, np.log(4))
    check.value(d, [[[0.25, 0.25, -0.75, 0.25]]])
