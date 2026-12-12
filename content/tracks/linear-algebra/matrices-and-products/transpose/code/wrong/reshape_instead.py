import numpy as np


def transpose(A):
    A = np.asarray(A, dtype=float)
    return A.reshape(A.shape[1], A.shape[0])
