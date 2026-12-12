import numpy as np


def correlation_matrix(X):
    A = np.asarray(X, dtype=float)
    Z = A / A.std(axis=0)
    return Z.T @ Z / A.shape[0]
