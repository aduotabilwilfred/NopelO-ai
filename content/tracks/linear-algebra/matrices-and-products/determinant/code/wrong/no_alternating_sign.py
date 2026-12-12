import numpy as np


def det(A):
    A = np.asarray(A, dtype=float)
    if A.shape == (3, 3):
        a, b, c = A[0]
        d, e, f = A[1]
        g, h, i = A[2]
        return float(a * (e * i - f * h) + b * (d * i - f * g) + c * (d * h - e * g))
    if A.shape == (2, 2):
        return float(A[0, 0] * A[1, 1] - A[0, 1] * A[1, 0])
    if A.shape == (1, 1):
        return float(A[0, 0])
    raise ValueError('unsupported')
