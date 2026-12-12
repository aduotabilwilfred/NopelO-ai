import numpy as np


def inverse_2x2(A):
    A = np.asarray(A, dtype=float)
    a, b = A[0]
    c, d = A[1]
    if abs(a * d - b * c) < 1e-12:
        return None
    return np.array([[d, -b], [-c, a]])
