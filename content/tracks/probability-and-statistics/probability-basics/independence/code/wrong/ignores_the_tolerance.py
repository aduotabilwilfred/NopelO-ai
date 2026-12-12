import numpy as np


def is_independent(joint, tol=1e-9):
    J = np.asarray(joint, dtype=float)
    if J.ndim != 2 or (J < 0).any() or abs(J.sum() - 1) > 1e-6:
        raise ValueError('bad table')
    expected = np.outer(J.sum(axis=1), J.sum(axis=0))
    return bool(np.all(np.abs(J - expected) <= 1e-9))
