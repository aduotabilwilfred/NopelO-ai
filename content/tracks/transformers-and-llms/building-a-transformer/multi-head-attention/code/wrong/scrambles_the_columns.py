import numpy as np


def split_heads(x, n_heads):
    x = np.asarray(x, dtype=float)
    if x.ndim != 2 or n_heads < 1 or x.shape[1] % n_heads != 0:
        raise ValueError('bad')
    return x.reshape(n_heads, x.shape[0], x.shape[1] // n_heads).copy()


def merge_heads(h):
    h = np.asarray(h, dtype=float)
    if h.ndim != 3:
        raise ValueError('bad')
    return h.reshape(h.shape[1], -1).copy()
