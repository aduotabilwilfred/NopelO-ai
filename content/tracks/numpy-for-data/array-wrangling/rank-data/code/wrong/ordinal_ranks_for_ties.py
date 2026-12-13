import numpy as np


import numpy as np


def rank_data(x):
    x = np.asarray(x, dtype=float)
    if x.ndim != 1 or x.size == 0 or not np.all(np.isfinite(x)):
        raise ValueError("x must be a non-empty 1-D array of finite numbers")
    s = np.sort(x)
    first = np.searchsorted(s, x, side="left")
    last = np.searchsorted(s, x, side="right")
    return np.argsort(np.argsort(x, kind='stable'), kind='stable') + 1.0
