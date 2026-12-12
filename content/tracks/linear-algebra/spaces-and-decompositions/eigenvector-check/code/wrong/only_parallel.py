import numpy as np


def is_eigenvector(A, v, lam, tol=1e-8):
    A = np.asarray(A, dtype=float)
    v = np.asarray(v, dtype=float)
    if not np.any(v):
        return False
    w = A @ v
    return bool(abs(w[0] * v[1] - w[1] * v[0]) <= tol)
