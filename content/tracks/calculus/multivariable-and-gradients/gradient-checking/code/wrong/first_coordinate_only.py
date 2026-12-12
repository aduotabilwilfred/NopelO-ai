import numpy as np


def gradient_error(f, grad, point, h=1e-5):
    x = np.array(point, dtype=float)
    up = x.copy()
    down = x.copy()
    up[0] += h
    down[0] -= h
    n0 = (f(up) - f(down)) / (2 * h)
    a0 = np.asarray(grad(x.copy()), dtype=float)[0]
    total = abs(a0) + abs(n0)
    return 0.0 if total == 0 else float(abs(a0 - n0) / total)
