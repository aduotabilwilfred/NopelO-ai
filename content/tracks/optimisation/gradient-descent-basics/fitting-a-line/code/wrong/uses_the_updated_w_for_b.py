import numpy as np


def fit_line(x, y, lr=0.05, steps=2000):
    X = np.asarray(x, dtype=float)
    Y = np.asarray(y, dtype=float)
    w = b = 0.0
    for _ in range(steps):
        w -= lr * 2 * np.mean((w * X + b - Y) * X)
        b -= lr * 2 * np.mean(w * X + b - Y)
    return float(w), float(b)
