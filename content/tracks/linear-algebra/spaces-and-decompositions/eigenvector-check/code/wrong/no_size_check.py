import numpy as np


def is_eigenvector(A, v, lam, tol=1e-8):
    A = np.asarray(A, dtype=float)
    v = np.asarray(v, dtype=float)
    if not np.any(v):
        return False
    n = min(A.shape[1], len(v))
    return bool(np.all(np.abs(A[:, :n] @ v[:n] - lam * v[: A.shape[0]]) <= tol))
