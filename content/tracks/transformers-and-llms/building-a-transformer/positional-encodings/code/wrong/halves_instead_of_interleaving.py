import numpy as np


def positional_encoding(T, d):
    if T < 1 or d < 2 or d % 2 != 0:
        raise ValueError('bad')
    angle = np.arange(T)[:, None] / (10000.0 ** (2 * np.arange(d // 2)[None, :] / d))
    return np.concatenate([np.sin(angle), np.cos(angle)], axis=1)
