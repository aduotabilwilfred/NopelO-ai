import numpy as np


def gaussian_mle(data):
    x = np.asarray(data, dtype=float)
    if x.ndim != 1 or x.size == 0:
        raise ValueError('bad data')
    m = float(np.median(x))
    return m, float(np.sqrt(((x - m) ** 2).mean()))
