import numpy as np


def matvec(A, x):
    A = np.asarray(A, dtype=float)
    x = np.asarray(x, dtype=float)
    return np.sum(A * x)
