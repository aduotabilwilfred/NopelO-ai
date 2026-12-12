import numpy as np


def split_heads(x, n_heads):
    # (T, d) -> (n_heads, T, d // n_heads)
    raise NotImplementedError


def merge_heads(h):
    # (n_heads, T, dh) -> (T, n_heads * dh)
    raise NotImplementedError
