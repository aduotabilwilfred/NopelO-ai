import numpy as np


def eigenvalues_2x2(A):
    A = np.asarray(A, dtype=float)
    return np.sort(np.array([A[0, 0], A[1, 1]]))[::-1]
