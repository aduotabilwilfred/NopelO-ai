import numpy as np


def matvec(A, x):
    A = np.asarray(A, dtype=float)
    x = np.asarray(x, dtype=float)
    return np.array([np.sum(A[:, j] * x[: A.shape[0]]) if A.shape[0] == len(x) else 0.0 for j in range(A.shape[1])])
