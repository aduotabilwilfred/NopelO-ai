import numpy as np


def trailing_mean(series, window):
    x = np.asarray(series, dtype=float)
    out = np.zeros(x.size)
    for t in range(1, x.size):
        lo = max(0, t - window + 1)
        out[t] = x[lo:t].mean()
    return out
