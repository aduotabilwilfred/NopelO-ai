import numpy as np


def hessian(f, point, h=1e-3):
    x = np.array(point, dtype=float)
    if x.ndim != 1 or x.size == 0:
        raise ValueError("point must be a non-empty 1-D sequence")
    n = x.size
    H = np.empty((n, n))
    for i in range(n):
        ei = np.zeros(n)
        ei[i] = h
        for j in range(n):
            ej = np.zeros(n)
            ej[j] = h
            H[i, j] = (f(x + ei + ej) - f(x + ei - ej) - f(x - ei + ej) + f(x - ei - ej)) / (4 * h * h)
    return H
