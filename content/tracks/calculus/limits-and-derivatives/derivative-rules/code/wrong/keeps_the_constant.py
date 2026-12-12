import numpy as np


def poly_derivative(coeffs):
    c = np.array(coeffs, dtype=float)
    return c * np.arange(c.size)
