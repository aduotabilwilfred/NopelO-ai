import numpy as np


def running_mean(samples):
    x = np.asarray(samples, dtype=float)
    np.cumsum(x, out=x)
    return x / np.arange(1, x.size + 1)
