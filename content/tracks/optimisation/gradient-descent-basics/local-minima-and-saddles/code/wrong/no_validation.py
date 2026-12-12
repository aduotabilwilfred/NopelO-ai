import numpy as np


def count_downhill_directions(H, tol=1e-9):
    A = np.asarray(H, dtype=float)
    return int((np.linalg.eigvals(A).real < -tol).sum())
