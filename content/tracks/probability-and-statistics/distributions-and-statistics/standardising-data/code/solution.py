import numpy as np


def standardise(X):
    A = np.asarray(X, dtype=float)
    if A.ndim != 2 or A.shape[0] == 0 or A.shape[1] == 0:
        raise ValueError("X must be a non-empty 2-D table")
    std = A.std(axis=0)
    safe = np.where(std == 0, 1.0, std)
    return (A - A.mean(axis=0)) / safe
