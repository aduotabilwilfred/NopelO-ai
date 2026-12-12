import numpy as np


def momentum_descent(grad, x0, lr, beta, steps):
    x = np.array(x0, dtype=float)
    v = np.zeros_like(x)
    for _ in range(steps):
        g = np.asarray(grad(x), dtype=float)
        v = beta * v + g
        x = x - lr * g
    return float(x) if x.ndim == 0 else x
