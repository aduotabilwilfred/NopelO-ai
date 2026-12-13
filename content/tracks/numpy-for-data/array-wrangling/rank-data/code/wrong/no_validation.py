import numpy as np


import numpy as np


def rank_data(x):
    x = np.asarray(x, dtype=float)
    s = np.sort(x)
    first = np.searchsorted(s, x, side="left")
    last = np.searchsorted(s, x, side="right")
    return (first + 1 + last) / 2.0
