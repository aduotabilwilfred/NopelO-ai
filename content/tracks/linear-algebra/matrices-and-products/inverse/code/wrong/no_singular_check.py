import numpy as np


def inverse_2x2(A):
    A = np.asarray(A, dtype=float)
    a, b = A[0]
    c, d = A[1]
    det = a * d - b * c
    with np.errstate(all='ignore'):
        return np.array([[d, -b], [-c, a]]) / det
