import numpy as np


def correlation_matrix(X):
    A = np.asarray(X, dtype=float)
    if A.ndim != 2 or A.shape[0] < 2:
        raise ValueError("X must be a 2-D table with at least 2 samples")
    std = A.std(axis=0)
    if (std == 0).any():
        raise ValueError("a constant column has no correlation")
    Z = (A - A.mean(axis=0)) / std
    return np.clip(Z.T @ Z / A.shape[0], -1.0, 1.0)
