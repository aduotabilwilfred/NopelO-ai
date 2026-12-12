import numpy as np


def is_orthogonal(Q, tol=1e-8):
    Q = np.asarray(Q, dtype=float)
    return bool(np.all(np.abs(Q.T @ Q - np.eye(Q.shape[1])) <= tol))
