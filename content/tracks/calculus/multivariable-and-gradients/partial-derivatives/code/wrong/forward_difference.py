import numpy as np


def partial(f, point, i, h=1e-5):
    x = np.array(point, dtype=float)
    up = x.copy()
    up[i] += h
    return float((f(up) - f(x)) / h)
