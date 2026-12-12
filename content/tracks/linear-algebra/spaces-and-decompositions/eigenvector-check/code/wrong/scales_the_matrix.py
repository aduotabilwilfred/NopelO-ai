import numpy as np


def is_eigenvector(A, v, lam, tol=1e-8):
    A = np.asarray(A, dtype=float)
    v = np.asarray(v, dtype=float)
    if not np.any(v):
        return False
    return bool(np.all(np.abs(lam * A @ v - v) <= tol))
