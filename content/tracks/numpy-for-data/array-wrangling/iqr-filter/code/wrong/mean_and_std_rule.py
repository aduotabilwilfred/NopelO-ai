import numpy as np


import numpy as np


def iqr_filter(x):
    x = np.asarray(x, dtype=float)
    if x.ndim != 1 or x.size == 0 or not np.all(np.isfinite(x)):
        raise ValueError("x must be a non-empty 1-D array of finite numbers")
    low = x.mean() - 2.0 * x.std()
    high = x.mean() + 2.0 * x.std()
    return x[(x >= low) & (x <= high)]
