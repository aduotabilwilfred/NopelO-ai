import numpy as np


def standardise(X):
    A = np.asarray(X, dtype=float)
    std = A.std(axis=1, keepdims=True)
    return (A - A.mean(axis=1, keepdims=True)) / np.where(std == 0, 1.0, std)
