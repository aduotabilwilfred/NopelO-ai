import numpy as np


def jacobian(f, point, h=1e-5):
    x = np.asarray(point, dtype=float)
    m = np.asarray(f(x), dtype=float).size
    J = np.empty((m, x.size))
    for j in range(x.size):
        x[j] += h
        up = np.asarray(f(x), dtype=float)
        x[j] -= 2 * h
        down = np.asarray(f(x), dtype=float)
        J[:, j] = (up - down) / (2 * h)
    return J
