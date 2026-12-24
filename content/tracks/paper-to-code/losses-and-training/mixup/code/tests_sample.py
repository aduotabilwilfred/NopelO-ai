import numpy as np
from nopelo_testing import case, check


@case()
def blend_uses_the_returned_weight(solution):
    X = np.array([[0.0], [1.0], [2.0]])
    m, a, b, lam = solution.mixup_batch(X, np.array([0, 1, 2]), 1.0, np.random.default_rng(0))
    check.value(np.ravel(m), lam * np.asarray(a) + (1 - lam) * np.asarray(b))


@case()
def even_logits(solution):
    check.value(solution.mixup_loss([[0.0, 0.0]], [0], [1], 0.3), np.log(2))
