import numpy as np


def eigenvalues_2x2(A):
    A = np.asarray(A, dtype=float)
    if A.shape != (2, 2):
        raise ValueError("A must be 2x2")
    tr = A[0, 0] + A[1, 1]
    det = A[0, 0] * A[1, 1] - A[0, 1] * A[1, 0]
    disc = tr * tr - 4 * det
    if disc < -1e-12:
        return None
    root = np.sqrt(max(disc, 0.0))
    return np.array([(tr + root) / 2, (tr - root) / 2])
