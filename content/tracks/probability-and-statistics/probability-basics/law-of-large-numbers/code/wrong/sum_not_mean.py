import numpy as np


def running_mean(samples):
    return np.cumsum(np.asarray(samples, dtype=float))
