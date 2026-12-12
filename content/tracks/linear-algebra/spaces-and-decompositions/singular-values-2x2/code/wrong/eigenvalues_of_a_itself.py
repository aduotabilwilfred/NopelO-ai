import numpy as np


def singular_values_2x2(A):
    A = np.asarray(A, dtype=float)
    tr = A[0, 0] + A[1, 1]
    det = A[0, 0] * A[1, 1] - A[0, 1] * A[1, 0]
    root = np.sqrt(max(tr * tr - 4 * det, 0.0))
    return np.abs(np.array([(tr + root) / 2, (tr - root) / 2]))
