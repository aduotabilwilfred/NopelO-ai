import numpy as np


def count_downhill_directions(H, tol=1e-9):
    A = np.asarray(H, dtype=float)
    if A.ndim != 2 or A.shape[0] != A.shape[1] or A.size == 0:
        raise ValueError("H must be a non-empty square matrix")
    if not np.allclose(A, A.T, atol=1e-8):
        raise ValueError("H must be symmetric")
    return int((np.linalg.eigvalsh(A) < -tol).sum())
