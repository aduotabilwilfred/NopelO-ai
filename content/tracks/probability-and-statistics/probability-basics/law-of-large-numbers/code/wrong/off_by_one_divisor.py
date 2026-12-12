import numpy as np


def running_mean(samples):
    x = np.asarray(samples, dtype=float)
    return np.cumsum(x) / np.arange(2, x.size + 2)
