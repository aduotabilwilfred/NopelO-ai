import numpy as np


def normal_pdf(x, mu=0.0, sigma=1.0):
    d = np.asarray(x, dtype=float) - mu
    return np.exp(-0.5 * d * d / sigma) / (sigma * np.sqrt(2 * np.pi))
