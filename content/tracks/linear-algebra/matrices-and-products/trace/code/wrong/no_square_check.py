import numpy as np


def trace(A):
    A = np.asarray(A, dtype=float)
    return float(sum(A[i, i] for i in range(min(A.shape))))
