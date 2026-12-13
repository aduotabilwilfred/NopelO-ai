import numpy as np


import numpy as np


def standardise_columns(X):
    X = np.asarray(X, dtype=float)
    if X.ndim != 2 or X.shape[0] < 1 or X.shape[1] < 1:
        raise ValueError("X must be a non-empty 2-D array")
    mean = X.mean(axis=0)
    std = X.std(axis=0, ddof=1) if X.shape[0] > 1 else X.std(axis=0)
    safe = np.where(std > 0, std, 1.0)
    return (X - mean) / safe
