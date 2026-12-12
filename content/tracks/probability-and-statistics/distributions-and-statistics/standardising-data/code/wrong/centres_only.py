import numpy as np


def standardise(X):
    A = np.asarray(X, dtype=float)
    return A - A.mean(axis=0)
