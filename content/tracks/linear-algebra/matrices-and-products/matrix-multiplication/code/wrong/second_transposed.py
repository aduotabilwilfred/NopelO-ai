import numpy as np


def matmul(A, B):
    return np.asarray(A, dtype=float) @ np.asarray(B, dtype=float).T
