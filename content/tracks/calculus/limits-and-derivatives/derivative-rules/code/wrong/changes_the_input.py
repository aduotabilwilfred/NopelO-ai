import numpy as np


def poly_derivative(coeffs):
    c = np.asarray(coeffs, dtype=float)
    if c.size == 1:
        return np.array([0.0])
    c *= np.arange(c.size)
    return c[1:]
