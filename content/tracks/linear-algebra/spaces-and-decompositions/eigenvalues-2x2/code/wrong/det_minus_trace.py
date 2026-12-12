import numpy as np


def eigenvalues_2x2(A):
    A = np.asarray(A, dtype=float)
    tr = A[0, 0] + A[1, 1]
    det = A[0, 0] * A[1, 1] - A[0, 1] * A[1, 0]
    disc = det * det - 4 * tr
    if disc < -1e-12:
        return None
    root = np.sqrt(max(disc, 0.0))
    return np.array([(det + root) / 2, (det - root) / 2])
