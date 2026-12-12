import numpy as np


def is_independent(joint, tol=1e-9):
    J = np.asarray(joint, dtype=float)
    expected = np.outer(J.sum(axis=1), J.sum(axis=0))
    return bool(np.all(np.abs(J - expected) <= tol))
