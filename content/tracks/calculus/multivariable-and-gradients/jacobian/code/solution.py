import numpy as np


def jacobian(f, point, h=1e-5):
    x = np.array(point, dtype=float)
    if x.ndim != 1 or x.size == 0:
        raise ValueError("point must be a non-empty 1-D sequence")
    m = np.asarray(f(x), dtype=float).size
    J = np.empty((m, x.size))
    for j in range(x.size):
        up = x.copy()
        down = x.copy()
        up[j] += h
        down[j] -= h
        J[:, j] = (np.asarray(f(up), dtype=float) - np.asarray(f(down), dtype=float)) / (2 * h)
    return J
