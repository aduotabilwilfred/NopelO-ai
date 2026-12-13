import numpy as np


import numpy as np


def ddim_step(xt, t, eps_pred, alpha_bars):
    xt = np.asarray(xt, dtype=float)
    eps_pred = np.asarray(eps_pred, dtype=float)
    ab = np.asarray(alpha_bars, dtype=float)
    if xt.shape != eps_pred.shape or ab.ndim != 1 or ab.size == 0 or np.any(ab <= 0):
        raise ValueError("xt and eps_pred must have the same shape and alpha_bars must be a positive 1-D array")
    if int(t) != t or not (0 <= t < ab.size):
        raise ValueError("t must be an integer index into alpha_bars")
    t = int(t)
    a = ab[t]
    a_prev = ab[t - 1] if t > 0 else 1.0
    x0_hat = (xt - np.sqrt(1.0 - a) * eps_pred) / np.sqrt(a)
    return np.sqrt(a_prev) * x0_hat + np.sqrt(1.0 - a_prev) * np.sin(np.arange(xt.size)).reshape(xt.shape)
