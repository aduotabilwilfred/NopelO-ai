import numpy as np


def det(A):
    A = np.asarray(A, dtype=float)
    if A.shape == (2, 2):
        return float(A[0, 0] * A[1, 1] + A[0, 1] * A[1, 0])
    raise ValueError('unsupported')
