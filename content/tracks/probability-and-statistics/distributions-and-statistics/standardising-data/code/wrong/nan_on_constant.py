import numpy as np


def standardise(X):
    A = np.asarray(X, dtype=float)
    with np.errstate(all='ignore'):
        return (A - A.mean(axis=0)) / A.std(axis=0)
