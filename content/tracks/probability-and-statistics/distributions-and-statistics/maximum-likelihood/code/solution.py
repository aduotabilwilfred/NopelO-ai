import numpy as np


def gaussian_mle(data):
    x = np.asarray(data, dtype=float)
    if x.ndim != 1 or x.size == 0:
        raise ValueError("data must be a non-empty 1-D sequence")
    mu = float(x.mean())
    sigma = float(np.sqrt(((x - mu) ** 2).mean()))
    return mu, sigma
