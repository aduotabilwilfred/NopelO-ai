import numpy as np


def train_linear(X, y, lr, steps):
    X = np.asarray(X, dtype=float)
    y = np.asarray(y, dtype=float)
    n, d = X.shape
    w = np.zeros(d)
    for _ in range(steps):
        grad = np.zeros(d)
        for i in range(n):
            grad = np.zeros(d)
            grad += 2 * (X[i] @ w - y[i]) * X[i] / n
        w -= lr * grad
    return w
