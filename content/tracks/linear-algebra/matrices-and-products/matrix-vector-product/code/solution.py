import numpy as np


def matvec(A, x):
    A = np.asarray(A, dtype=float)
    x = np.asarray(x, dtype=float)
    if A.ndim != 2 or x.ndim != 1 or A.shape[1] != x.shape[0]:
        raise ValueError("A must be (m, n) and x must have n entries")
    out = np.empty(A.shape[0])
    for i in range(A.shape[0]):
        out[i] = np.sum(A[i] * x)
    return out
