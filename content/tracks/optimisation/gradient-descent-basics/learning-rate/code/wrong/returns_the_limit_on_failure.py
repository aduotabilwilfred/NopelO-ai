import numpy as np


def steps_to_converge(h, lr, x0=1.0, tol=1e-3, max_steps=1000):
    x = float(x0)
    if abs(x) < tol:
        return 0
    for k in range(1, max_steps + 1):
        x = x - lr * h * x
        if abs(x) < tol:
            return k
    return max_steps
