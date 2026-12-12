import numpy as np


def gaussian_mle(data):
    x = np.asarray(data, dtype=float)
    if x.ndim != 1 or x.size == 0:
        raise ValueError('bad data')
    return float(x.mean()), float(x.var())
