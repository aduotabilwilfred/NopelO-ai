import numpy as np


def fit_line(x, y, lr=0.05, steps=2000):
    X = np.asarray(x, dtype=float)
    Y = np.asarray(y, dtype=float)
    w = b = 0.0
    for _ in range(100):
        err = w * X + b - Y
        w, b = w - lr * 2 * np.mean(err * X), b - lr * 2 * np.mean(err)
    return float(w), float(b)
