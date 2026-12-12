import numpy as np


def split_heads(x, n_heads):
    x = np.asarray(x, dtype=float)
    if x.ndim != 2 or n_heads < 1 or x.shape[1] % n_heads != 0:
        raise ValueError('bad')
    T, d = x.shape
    return x.reshape(T, d // n_heads, n_heads).transpose(2, 0, 1).copy()


def merge_heads(h):
    h = np.asarray(h, dtype=float)
    if h.ndim != 3:
        raise ValueError('bad')
    n, T, dh = h.shape
    return h.transpose(1, 2, 0).reshape(T, n * dh).copy()
