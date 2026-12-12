import numpy as np


def positional_encoding(T, d):
    if T < 1 or d < 2 or d % 2 != 0:
        raise ValueError("T must be positive and d a positive even number")
    pos = np.arange(T)[:, None]
    i = np.arange(d // 2)[None, :]
    angle = pos / (10000.0 ** (2 * i / d))
    pe = np.zeros((T, d))
    pe[:, 0::2] = np.sin(angle)
    pe[:, 1::2] = np.cos(angle)
    return pe
