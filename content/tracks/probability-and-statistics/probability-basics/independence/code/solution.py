import numpy as np


def is_independent(joint, tol=1e-9):
    J = np.asarray(joint, dtype=float)
    if J.ndim != 2 or (J < 0).any() or abs(J.sum() - 1) > 1e-6:
        raise ValueError("joint must be a 2-D table of probabilities that add up to 1")
    expected = np.outer(J.sum(axis=1), J.sum(axis=0))
    return bool(np.all(np.abs(J - expected) <= tol))
