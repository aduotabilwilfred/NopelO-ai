import numpy as np


def identity(n):
    out = np.zeros((max(n, 1), max(n, 1)))
    for i in range(max(n, 1)):
        out[i, i] = 1.0
    return out
