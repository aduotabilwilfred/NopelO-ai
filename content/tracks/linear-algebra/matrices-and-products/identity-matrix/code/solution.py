import numpy as np


def identity(n):
    if n < 1:
        raise ValueError("n must be at least 1")
    out = np.zeros((n, n))
    for i in range(n):
        out[i, i] = 1.0
    return out
