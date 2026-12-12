import numpy as np


def singular_values_2x2(A):
    A = np.asarray(A, dtype=float)
    M = A.T @ A
    tr = M[0, 0] + M[1, 1]
    det = M[0, 0] * M[1, 1] - M[0, 1] * M[1, 0]
    root = np.sqrt(max(tr * tr - 4 * det, 0.0))
    return np.sqrt(np.clip(np.array([(tr - root) / 2, (tr + root) / 2]), 0.0, None))
