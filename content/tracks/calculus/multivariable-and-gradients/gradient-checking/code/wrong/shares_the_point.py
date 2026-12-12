import numpy as np


def gradient_error(f, grad, point, h=1e-5):
    x = np.asarray(point, dtype=float)
    n = np.empty(x.size)
    for i in range(x.size):
        up = x.copy()
        down = x.copy()
        up[i] += h
        down[i] -= h
        n[i] = (f(up) - f(down)) / (2 * h)
    a = np.asarray(grad(x), dtype=float)
    total = np.linalg.norm(a) + np.linalg.norm(n)
    return 0.0 if total == 0 else float(np.linalg.norm(a - n) / total)
