import numpy as np


def standardise(X):
    A = np.asarray(X, dtype=float)
    std = np.where(A.std(axis=0) == 0, 1.0, A.std(axis=0))
    A -= A.mean(axis=0)
    A /= std
    return A
