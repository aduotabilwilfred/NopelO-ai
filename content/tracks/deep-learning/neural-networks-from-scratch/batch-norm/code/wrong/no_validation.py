import numpy as np


import numpy as np


def batch_norm(X, gamma, beta, eps=1e-5):
    X = np.asarray(X, dtype=float)
    gamma = np.asarray(gamma, dtype=float)
    beta = np.asarray(beta, dtype=float)
    mean = X.mean(axis=0)
    var = X.var(axis=0)
    xhat = (X - mean) / np.sqrt(var + eps)
    return gamma * xhat + beta, mean, var
