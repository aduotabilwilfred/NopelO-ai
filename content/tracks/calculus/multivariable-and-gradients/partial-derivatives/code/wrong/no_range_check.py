import numpy as np


def partial(f, point, i, h=1e-5):
    x = np.array(point, dtype=float)
    up = x.copy()
    down = x.copy()
    up[i] += h
    down[i] -= h
    return float((f(up) - f(down)) / (2 * h))
