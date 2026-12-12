import numpy as np


def matmul(A, B):
    A = np.asarray(A, dtype=float)
    B = np.asarray(B, dtype=float)
    n = min(A.shape[1], B.shape[0])
    return A[:, :n] @ B[:n]
