import numpy as np


def gradient(f, point, h=1e-5):
    x = np.array(point, dtype=float)
    g = np.zeros(x.size)
    up = x.copy()
    down = x.copy()
    up[0] += h
    down[0] -= h
    g[0] = (f(up) - f(down)) / (2 * h)
    return g
