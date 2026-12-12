import numpy as np


def steps_to_converge(h, lr, x0=1.0, tol=1e-3, max_steps=1000):
    x = float(x0)
    for k in range(max_steps):
        if abs(x) < tol:
            return k
        x = x - lr * h * x
    return -1
