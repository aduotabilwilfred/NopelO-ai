import numpy as np


def gradient(f, point, h=1e-5):
    x = np.asarray(point, dtype=float)
    g = np.empty(x.size)
    for i in range(x.size):
        x[i] += h
        up = f(x)
        x[i] -= 2 * h
        down = f(x)
        g[i] = (up - down) / (2 * h)
    return g
