import numpy as np


def fit_line(x, y, lr=0.05, steps=2000):
    X = np.asarray(x, dtype=float)
    Y = np.asarray(y, dtype=float)
    if X.ndim != 1 or X.shape != Y.shape or X.size < 2:
        raise ValueError("x and y must be 1-D, the same length, with at least 2 points")
    w = b = 0.0
    for _ in range(steps):
        err = w * X + b - Y
        dw = 2 * np.mean(err * X)
        db = 2 * np.mean(err)
        w -= lr * dw
        b -= lr * db
    return float(w), float(b)
