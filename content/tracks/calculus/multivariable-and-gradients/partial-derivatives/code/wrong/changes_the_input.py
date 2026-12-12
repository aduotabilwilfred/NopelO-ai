import numpy as np


def partial(f, point, i, h=1e-5):
    x = np.asarray(point, dtype=float)
    x[i] += h
    up = f(x)
    x[i] -= 2 * h
    down = f(x)
    return float((up - down) / (2 * h))
