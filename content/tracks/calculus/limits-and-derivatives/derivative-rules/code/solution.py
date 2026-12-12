import numpy as np


def poly_derivative(coeffs):
    c = np.array(coeffs, dtype=float)
    if c.ndim != 1 or c.size == 0:
        raise ValueError("coeffs must be a non-empty 1-D sequence")
    if c.size == 1:
        return np.array([0.0])
    return c[1:] * np.arange(1, c.size)
