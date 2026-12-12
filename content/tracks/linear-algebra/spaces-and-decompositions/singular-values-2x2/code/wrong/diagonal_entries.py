import numpy as np


def singular_values_2x2(A):
    A = np.asarray(A, dtype=float)
    return np.sort(np.abs(np.diag(A)))[::-1]
