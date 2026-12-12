import numpy as np


def is_eigenvector(A, v, lam, tol=1e-8):
    A = np.asarray(A, dtype=float)
    v = np.asarray(v, dtype=float)
    if A.ndim != 2 or v.ndim != 1 or A.shape[1] != v.shape[0]:
        raise ValueError("A must be (m, n) and v must have n entries")
    if not np.any(v):
        return False
    return bool(np.all(np.abs(A @ v - lam * v) <= tol))
