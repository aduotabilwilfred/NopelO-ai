import numpy as np


def gradient(f, point, h=1e-5):
    x = np.array(point, dtype=float)
    if x.ndim != 1 or x.size == 0:
        raise ValueError("point must be a non-empty 1-D sequence")
    g = np.empty(x.size)
    for i in range(x.size):
        up = x.copy()
        down = x.copy()
        up[i] += h
        down[i] -= h
        g[i] = (f(up) - f(down)) / (2 * h)
    return g
