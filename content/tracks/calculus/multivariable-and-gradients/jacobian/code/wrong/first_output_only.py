import numpy as np


def jacobian(f, point, h=1e-5):
    x = np.array(point, dtype=float)
    m = np.asarray(f(x), dtype=float).size
    g = np.empty(x.size)
    for j in range(x.size):
        up = x.copy()
        down = x.copy()
        up[j] += h
        down[j] -= h
        g[j] = (np.asarray(f(up), dtype=float)[0] - np.asarray(f(down), dtype=float)[0]) / (2 * h)
    return np.tile(g, (m, 1))
