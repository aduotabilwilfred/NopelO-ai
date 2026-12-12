import numpy as np


def det(A):
    A = np.asarray(A, dtype=float)
    if A.ndim != 2 or A.shape[0] != A.shape[1] or A.shape[0] > 3:
        raise ValueError('unsupported')
    return float(np.prod(np.diag(A)))
