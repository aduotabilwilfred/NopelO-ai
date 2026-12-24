import numpy as np


def precision_recall(y_true, y_pred):
    y_true = np.asarray(y_true)
    y_pred = np.asarray(y_pred)
    tp = np.sum((y_true == 1) & (y_pred == 1))
    actual = np.sum(y_true == 1)
    predicted = np.sum(y_pred == 1)
    precision = tp / predicted if predicted else float('nan')
    recall = tp / actual if actual else 0.0
    return float(precision), float(recall)
