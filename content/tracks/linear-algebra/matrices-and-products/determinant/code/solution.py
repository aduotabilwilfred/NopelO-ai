import numpy as np


def det(A):
    A = np.asarray(A, dtype=float)
    if A.ndim != 2 or A.shape[0] != A.shape[1] or A.shape[0] not in (1, 2, 3):
        raise ValueError("A must be a 1x1, 2x2 or 3x3 matrix")
    n = A.shape[0]
    if n == 1:
        return float(A[0, 0])
    if n == 2:
        return float(A[0, 0] * A[1, 1] - A[0, 1] * A[1, 0])
    a, b, c = A[0]
    d, e, f = A[1]
    g, h, i = A[2]
    return float(a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g))
