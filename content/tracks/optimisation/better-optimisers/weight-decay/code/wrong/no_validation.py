import numpy as np


def ridge_loss_and_grad(w, X, y, lam):
    w, X, y = (np.asarray(a, dtype=float) for a in (w, X, y))
    err = X @ w - y
    return float((err * err).mean() + lam * (w * w).sum()), (2.0 / len(y)) * (X.T @ err) + 2.0 * lam * w
