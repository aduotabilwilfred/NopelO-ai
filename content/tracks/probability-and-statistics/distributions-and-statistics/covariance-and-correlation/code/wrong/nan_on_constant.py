import numpy as np


def correlation_matrix(X):
    A = np.asarray(X, dtype=float)
    if A.ndim != 2 or A.shape[0] < 2:
        raise ValueError('bad table')
    with np.errstate(all='ignore'):
        Z = (A - A.mean(axis=0)) / A.std(axis=0)
        return Z.T @ Z / A.shape[0]
