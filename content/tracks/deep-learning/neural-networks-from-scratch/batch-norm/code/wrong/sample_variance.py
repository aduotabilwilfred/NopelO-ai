import numpy as np


import numpy as np


def batch_norm(X, gamma, beta, eps=1e-5):
    X = np.asarray(X, dtype=float)
    gamma = np.asarray(gamma, dtype=float)
    beta = np.asarray(beta, dtype=float)
    if X.ndim != 2 or X.shape[0] < 1 or gamma.shape != (X.shape[1],) or beta.shape != (X.shape[1],):
        raise ValueError("X must be (n, d); gamma and beta must be (d,)")
    mean = X.mean(axis=0)
    var = X.var(axis=0, ddof=1) if X.shape[0] > 1 else X.var(axis=0)
    xhat = (X - mean) / np.sqrt(var + eps)
    return gamma * xhat + beta, mean, var
