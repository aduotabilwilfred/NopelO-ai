import numpy as np


def partial(f, point, i, h=1e-5):
    x = np.array(point, dtype=float)
    if x.ndim != 1:
        raise ValueError("point must be 1-D")
    if not 0 <= i < x.size:
        raise ValueError("i is out of range")
    up = x.copy()
    down = x.copy()
    up[i] += h
    down[i] -= h
    return float((f(up) - f(down)) / (2 * h))
