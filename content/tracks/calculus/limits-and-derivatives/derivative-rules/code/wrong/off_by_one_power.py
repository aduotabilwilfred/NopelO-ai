import numpy as np


def poly_derivative(coeffs):
    c = np.array(coeffs, dtype=float)
    if c.size == 1:
        return np.array([0.0])
    return c[1:] * np.arange(c.size - 1)
