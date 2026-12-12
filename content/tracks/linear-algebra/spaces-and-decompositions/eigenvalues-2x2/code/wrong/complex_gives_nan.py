import numpy as np


def eigenvalues_2x2(A):
    A = np.asarray(A, dtype=float)
    tr = A[0, 0] + A[1, 1]
    det = A[0, 0] * A[1, 1] - A[0, 1] * A[1, 0]
    with np.errstate(all='ignore'):
        root = np.sqrt(tr * tr - 4 * det)
    return np.array([(tr + root) / 2, (tr - root) / 2])
