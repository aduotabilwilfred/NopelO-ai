import numpy as np


def split_heads(x, n_heads):
    x = np.asarray(x, dtype=float)
    if x.ndim != 2 or n_heads < 1 or x.shape[1] % n_heads != 0:
        raise ValueError('bad')
    T, d = x.shape
    return x.reshape(T, n_heads, d // n_heads).transpose(1, 0, 2)


def merge_heads(h):
    h = np.asarray(h, dtype=float)
    if h.ndim != 3:
        raise ValueError('bad')
    n, T, dh = h.shape
    return h.transpose(1, 0, 2).reshape(T, n * dh)
