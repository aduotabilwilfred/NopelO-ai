import numpy as np


def poly_derivative(coeffs):
    c = np.array(coeffs, dtype=float)
    return c[1:] if c.size > 1 else np.array([0.0])
