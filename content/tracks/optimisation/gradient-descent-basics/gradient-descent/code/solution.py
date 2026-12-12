import numpy as np


def gradient_descent(grad, x0, lr, steps):
    if steps < 0:
        raise ValueError("steps must not be negative")
    x = np.array(x0, dtype=float)
    for _ in range(steps):
        x = x - lr * np.asarray(grad(x), dtype=float)
    return float(x) if x.ndim == 0 else x
