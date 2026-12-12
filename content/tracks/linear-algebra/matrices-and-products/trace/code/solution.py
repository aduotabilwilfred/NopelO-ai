import numpy as np


def trace(A):
    A = np.asarray(A, dtype=float)
    if A.ndim != 2 or A.shape[0] != A.shape[1]:
        raise ValueError("A must be a square matrix")
    total = 0.0
    for i in range(A.shape[0]):
        total += A[i, i]
    return float(total)
