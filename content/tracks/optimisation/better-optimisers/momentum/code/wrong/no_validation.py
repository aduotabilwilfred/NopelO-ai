import numpy as np


def momentum_descent(grad, x0, lr, beta, steps):
    x = np.array(x0, dtype=float)
    v = np.zeros_like(x)
    for _ in range(max(steps, 0)):
        v = beta * v + np.asarray(grad(x), dtype=float)
        x = x - lr * v
    return float(x) if x.ndim == 0 else x
