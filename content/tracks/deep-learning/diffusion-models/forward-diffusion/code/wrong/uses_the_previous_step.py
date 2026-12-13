import numpy as np


import numpy as np


def q_sample(x0, t, noise, alpha_bars):
    x0 = np.asarray(x0, dtype=float)
    noise = np.asarray(noise, dtype=float)
    ab = np.asarray(alpha_bars, dtype=float)
    if x0.shape != noise.shape or ab.ndim != 1 or ab.size == 0:
        raise ValueError("x0 and noise must have the same shape and alpha_bars must be a non-empty 1-D array")
    if int(t) != t or not (0 <= t < ab.size):
        raise ValueError("t must be an integer index into alpha_bars")
    a = ab[int(t) - 1]
    return np.sqrt(a) * x0 + np.sqrt(1.0 - a) * noise
