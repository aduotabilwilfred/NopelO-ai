import numpy as np


def gradient(f, point, h=1e-5):
    x = np.array(point, dtype=float)
    g = np.empty(x.size)
    for i in range(x.size):
        up = x.copy()
        down = x.copy()
        up[i] += h
        down[i] -= h
        g[i] = (f(down) - f(up)) / (2 * h)
    return g
