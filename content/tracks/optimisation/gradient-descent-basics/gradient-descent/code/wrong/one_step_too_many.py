import numpy as np


def gradient_descent(grad, x0, lr, steps):
    x = np.array(x0, dtype=float)
    for _ in range(steps + 1):
        x = x - lr * np.asarray(grad(x), dtype=float)
    return float(x) if x.ndim == 0 else x
