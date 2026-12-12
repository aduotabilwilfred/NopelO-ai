import numpy as np


def count_downhill_directions(H, tol=1e-9):
    A = np.asarray(H, dtype=float)
    if A.ndim != 2 or A.shape[0] != A.shape[1] or not np.allclose(A, A.T, atol=1e-8):
        raise ValueError('bad H')
    return int((np.linalg.eigvalsh(A) <= tol).sum())
