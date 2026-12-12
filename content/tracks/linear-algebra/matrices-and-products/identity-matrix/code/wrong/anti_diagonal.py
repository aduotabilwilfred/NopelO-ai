import numpy as np


def identity(n):
    out = np.zeros((n, n))
    for i in range(n):
        out[i, n - 1 - i] = 1.0
    return out
