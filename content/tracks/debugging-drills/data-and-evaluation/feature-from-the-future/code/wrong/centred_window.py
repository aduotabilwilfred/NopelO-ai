import numpy as np


def trailing_mean(series, window):
    x = np.asarray(series, dtype=float)
    out = np.zeros(x.size)
    for t in range(1, x.size):
        lo = max(0, t - window)
        out[t] = x[max(0, t - window):t + window].mean()
    return out
