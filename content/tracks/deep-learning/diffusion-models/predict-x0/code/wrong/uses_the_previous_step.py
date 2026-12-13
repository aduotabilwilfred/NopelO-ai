import numpy as np


import numpy as np


def predict_x0(xt, t, eps_pred, alpha_bars):
    xt = np.asarray(xt, dtype=float)
    eps_pred = np.asarray(eps_pred, dtype=float)
    ab = np.asarray(alpha_bars, dtype=float)
    if xt.shape != eps_pred.shape or ab.ndim != 1 or ab.size == 0:
        raise ValueError("xt and eps_pred must have the same shape and alpha_bars must be a non-empty 1-D array")
    if int(t) != t or not (0 <= t < ab.size):
        raise ValueError("t must be an integer index into alpha_bars")
    a = ab[int(t) - 1]
    if a <= 0.0:
        raise ValueError("alpha_bar must be positive")
    return (xt - np.sqrt(1.0 - a) * eps_pred) / np.sqrt(a)
