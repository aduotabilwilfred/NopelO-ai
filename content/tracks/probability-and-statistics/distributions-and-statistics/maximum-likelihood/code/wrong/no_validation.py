import numpy as np


def gaussian_mle(data):
    x = np.asarray(data, dtype=float)
    return float(x.mean()), float(x.std())
