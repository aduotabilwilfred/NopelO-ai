import numpy as np


def split_heads(x, n_heads):
    x = np.asarray(x, dtype=float)
    T, d = x.shape
    return x.reshape(T, n_heads, d // n_heads).transpose(1, 0, 2).copy()


def merge_heads(h):
    h = np.asarray(h, dtype=float)
    n, T, dh = h.shape
    return h.transpose(1, 0, 2).reshape(T, n * dh).copy()
