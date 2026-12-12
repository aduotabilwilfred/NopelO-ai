import numpy as np


def limit_at(f, a, h=1e-6):
    left = f(a - h)
    right = f(a + h)
    if not (np.isfinite(left) and np.isfinite(right)):
        return None
    if abs(left) > 1e8 or abs(right) > 1e8:
        return None
    if abs(left - right) > 1e-3 * max(1.0, abs(left), abs(right)):
        return None
    return float((left + right) / 2)
