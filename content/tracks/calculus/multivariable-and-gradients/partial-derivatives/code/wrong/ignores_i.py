import numpy as np


def partial(f, point, i, h=1e-5):
    x = np.array(point, dtype=float)
    up = x.copy()
    down = x.copy()
    up[0] += h
    down[0] -= h
    return float((f(up) - f(down)) / (2 * h))
