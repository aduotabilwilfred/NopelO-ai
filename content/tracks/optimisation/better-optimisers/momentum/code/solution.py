import numpy as np


def momentum_descent(grad, x0, lr, beta, steps):
    if steps < 0 or not 0 <= beta < 1:
        raise ValueError("steps must be non-negative and beta in [0, 1)")
    x = np.array(x0, dtype=float)
    v = np.zeros_like(x)
    for _ in range(steps):
        v = beta * v + np.asarray(grad(x), dtype=float)
        x = x - lr * v
    return float(x) if x.ndim == 0 else x
