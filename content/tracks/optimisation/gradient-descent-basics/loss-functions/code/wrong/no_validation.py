import numpy as np


def huber_loss(y_true, y_pred, delta=1.0):
    a = np.abs(np.asarray(y_true, dtype=float) - np.asarray(y_pred, dtype=float))
    return float(np.where(a <= delta, 0.5 * a * a, delta * (a - 0.5 * delta)).mean())
