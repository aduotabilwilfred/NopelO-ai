import numpy as np


def hessian(f, point, h=1e-3):
    x = np.array(point, dtype=float)
    n = x.size
    H = np.zeros((n, n))
    for i in range(n):
        e = np.zeros(n)
        e[i] = h
        H[i, i] = (f(x + e) - 2 * f(x) + f(x - e)) / h ** 2
    return H
