import numpy as np


def rank(A):
    return int(np.sum(np.any(np.asarray(A, dtype=float) != 0, axis=1)))
