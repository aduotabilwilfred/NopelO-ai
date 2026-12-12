import numpy as np


def huber_loss(y_true, y_pred, delta=1.0):
    r = np.asarray(y_true, dtype=float) - np.asarray(y_pred, dtype=float)
    return float((0.5 * r * r).mean())
