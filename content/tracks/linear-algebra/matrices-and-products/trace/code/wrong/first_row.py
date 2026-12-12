import numpy as np


def trace(A):
    return float(np.sum(np.asarray(A, dtype=float)[0]))
