import numpy as np


def transpose(A):
    A = np.asarray(A, dtype=float)
    if A.ndim != 2:
        raise ValueError("A must be 2-D")
    m, n = A.shape
    out = np.empty((n, m))
    for i in range(m):
        for j in range(n):
            out[j, i] = A[i, j]
    return out
