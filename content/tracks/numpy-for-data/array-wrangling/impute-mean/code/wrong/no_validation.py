import numpy as np


import numpy as np


def impute_mean(X):
    X = np.array(X, dtype=float)
    X = np.atleast_2d(X).T if X.ndim == 1 else X
    missing = np.isnan(X)
    counts = (~missing).sum(axis=0)
    sums = np.where(missing, 0.0, X).sum(axis=0)
    means = np.divide(sums, counts, out=np.zeros(X.shape[1]), where=counts > 0)
    return np.where(missing, means[None, :], X)
