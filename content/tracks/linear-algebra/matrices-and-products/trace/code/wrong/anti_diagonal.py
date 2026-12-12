import numpy as np


def trace(A):
    A = np.asarray(A, dtype=float)
    n = A.shape[0]
    return float(sum(A[i, n - 1 - i] for i in range(n)))
