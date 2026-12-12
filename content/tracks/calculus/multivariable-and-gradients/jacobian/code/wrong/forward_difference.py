import numpy as np


def jacobian(f, point, h=1e-5):
    x = np.array(point, dtype=float)
    y = np.asarray(f(x), dtype=float)
    J = np.empty((y.size, x.size))
    for j in range(x.size):
        up = x.copy()
        up[j] += h
        J[:, j] = (np.asarray(f(up), dtype=float) - y) / h
    return J
