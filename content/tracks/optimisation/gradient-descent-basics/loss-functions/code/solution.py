import numpy as np


def huber_loss(y_true, y_pred, delta=1.0):
    t = np.asarray(y_true, dtype=float)
    p = np.asarray(y_pred, dtype=float)
    if t.shape != p.shape or t.size == 0:
        raise ValueError("y_true and y_pred must have the same non-empty shape")
    if delta <= 0:
        raise ValueError("delta must be positive")
    a = np.abs(t - p)
    cost = np.where(a <= delta, 0.5 * a * a, delta * (a - 0.5 * delta))
    return float(cost.mean())
