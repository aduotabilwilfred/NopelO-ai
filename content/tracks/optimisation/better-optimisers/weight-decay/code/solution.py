import numpy as np


def ridge_loss_and_grad(w, X, y, lam):
    w = np.asarray(w, dtype=float)
    X = np.asarray(X, dtype=float)
    y = np.asarray(y, dtype=float)
    if lam < 0:
        raise ValueError("lam must not be negative")
    if X.ndim != 2 or w.shape != (X.shape[1],) or y.shape != (X.shape[0],):
        raise ValueError("shapes do not fit together")
    err = X @ w - y
    loss = float((err * err).mean() + lam * (w * w).sum())
    grad = (2.0 / len(y)) * (X.T @ err) + 2.0 * lam * w
    return loss, grad
