import numpy as np


def running_mean(samples):
    x = np.asarray(samples, dtype=float)
    if x.ndim != 1 or x.size == 0:
        raise ValueError("samples must be a non-empty 1-D sequence")
    return np.cumsum(x) / np.arange(1, x.size + 1)
