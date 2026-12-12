import numpy as np


def partial(f, point, i, h=1e-5):
    x = np.array(point, dtype=float)
    return float((f(x + h) - f(x - h)) / (2 * h))
