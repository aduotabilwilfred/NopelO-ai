import numpy as np


import numpy as np


def bias_variance(preds, y_true):
    preds = np.asarray(preds, dtype=float)
    y_true = np.asarray(y_true, dtype=float)
    if preds.ndim != 2 or y_true.ndim != 1 or preds.shape[1] != y_true.shape[0] or preds.shape[0] < 1 or y_true.size == 0:
        raise ValueError("preds must be (models, points) and y_true must be (points,)")
    mean_pred = preds.mean(axis=0)
    bias_sq = float(np.mean((mean_pred - y_true) ** 2))
    variance = float(np.mean(preds.var(axis=0, ddof=1) if preds.shape[0] > 1 else np.zeros(preds.shape[1])))
    mse = float(np.mean((preds - y_true) ** 2))
    return bias_sq, variance, mse
