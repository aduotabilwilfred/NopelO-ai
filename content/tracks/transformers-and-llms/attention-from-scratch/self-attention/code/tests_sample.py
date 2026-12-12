import numpy as np
from nopelo_testing import case, check


@case()
def identity_maps(solution):
    out, w = solution.self_attention(np.eye(2), np.eye(2), np.eye(2), np.eye(2))
    p = np.exp(1 / np.sqrt(2)) / (np.exp(1 / np.sqrt(2)) + 1)
    check.value(w, [[p, 1 - p], [1 - p, p]])
    check.value(out, w)


@case()
def every_row_adds_to_one(solution):
    rng = np.random.default_rng(0)
    out, w = solution.self_attention(rng.normal(size=(5, 4)), rng.normal(size=(4, 3)), rng.normal(size=(4, 3)), rng.normal(size=(4, 2)))
    check.value(w.sum(axis=1), np.ones(5))
