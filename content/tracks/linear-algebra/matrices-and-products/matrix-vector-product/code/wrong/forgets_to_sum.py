import numpy as np


def matvec(A, x):
    return np.asarray(A, dtype=float) * np.asarray(x, dtype=float)
