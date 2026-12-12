import numpy as np


def matvec(A, x):
    A = np.asarray(A, dtype=float)
    x = np.asarray(x, dtype=float)
    n = min(A.shape[1], len(x))
    return np.array([np.sum(A[i, :n] * x[:n]) for i in range(A.shape[0])])
