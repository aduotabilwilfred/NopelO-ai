import numpy as np


import numpy as np


def bias_variance(preds, y_true):
    preds = np.asarray(preds, dtype=float)
    y_true = np.asarray(y_true, dtype=float)
    mean_pred = preds.mean(axis=0)
    bias_sq = float(np.mean((mean_pred - y_true) ** 2))
    variance = float(np.mean(preds.var(axis=0)))
    mse = float(np.mean((preds - y_true) ** 2))
    return bias_sq, variance, mse
