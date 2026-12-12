import numpy as np


def is_orthogonal(Q, tol=1e-8):
    Q = np.asarray(Q, dtype=float)
    if Q.ndim != 2 or Q.shape[0] != Q.shape[1]:
        return False
    return bool(np.all(np.abs(Q.T @ Q - np.eye(Q.shape[0])) <= tol))
