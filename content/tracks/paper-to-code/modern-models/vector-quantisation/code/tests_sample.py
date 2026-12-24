import numpy as np
from nopelo_testing import case, check


@case()
def snaps_to_the_nearest_code(solution):
    zq, ids = solution.quantise([[0.9, 0.1], [0.2, 0.1]], [[0.0, 0.0], [1.0, 0.0]])
    check.value(ids, [1, 0])
    check.value(zq, [[1.0, 0.0], [0.0, 0.0]])


@case()
def gradients_for_one_vector(solution):
    dz, dc = solution.vq_gradients([[1.5]], [[1.0], [9.0]], [[10.0]], beta=0.25)
    check.value(dz, [[10.25]])
    check.value(dc, [[-1.0], [0.0]])
