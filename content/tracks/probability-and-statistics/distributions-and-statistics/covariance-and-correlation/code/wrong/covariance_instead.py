import numpy as np


def correlation_matrix(X):
    A = np.asarray(X, dtype=float)
    Xc = A - A.mean(axis=0)
    return Xc.T @ Xc / (A.shape[0] - 1)
