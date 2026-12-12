import numpy as np


def is_eigenvector(A, v, lam, tol=1e-8):
    A = np.asarray(A, dtype=float)
    v = np.asarray(v, dtype=float)
    return bool(np.all(np.abs(A @ v - lam * v) <= tol))
