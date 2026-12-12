import numpy as np


def momentum_descent(grad, x0, lr, beta, steps):
    x = np.array(x0, dtype=float)
    for _ in range(steps):
        v = np.zeros_like(x)
        v = beta * v + np.asarray(grad(x), dtype=float)
        x = x - lr * v
    return float(x) if x.ndim == 0 else x
