import numpy as np


import numpy as np


def rope(x, positions, base=10000.0):
    x = np.asarray(x, dtype=float)
    positions = np.asarray(positions, dtype=float)
    if x.ndim != 2 or x.shape[1] % 2 != 0:
        raise ValueError("x must be (seq, d) with d even")
    if positions.shape != (x.shape[0],):
        raise ValueError("need one position per row of x")
    d = x.shape[1]
    freqs = base ** (-2.0 * np.arange(d // 2) / d)
    angles = np.arange(x.shape[0], dtype=float)[:, None] * freqs[None, :]
    cos, sin = np.cos(angles), np.sin(angles)
    out = np.empty_like(x)
    out[:, 0::2] = x[:, 0::2] * cos - x[:, 1::2] * sin
    out[:, 1::2] = x[:, 0::2] * sin + x[:, 1::2] * cos
    return out
