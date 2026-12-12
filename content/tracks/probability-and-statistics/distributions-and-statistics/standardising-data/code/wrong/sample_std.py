import numpy as np


def standardise(X):
    A = np.asarray(X, dtype=float)
    std = A.std(axis=0, ddof=1)
    return (A - A.mean(axis=0)) / np.where(std == 0, 1.0, std)
