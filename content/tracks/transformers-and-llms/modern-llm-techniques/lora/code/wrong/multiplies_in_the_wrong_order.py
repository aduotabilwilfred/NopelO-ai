import numpy as np


import numpy as np


def lora_forward(x, W, A, B, alpha):
    x = np.asarray(x, dtype=float)
    W = np.asarray(W, dtype=float)
    A = np.asarray(A, dtype=float)
    B = np.asarray(B, dtype=float)
    if x.ndim != 2 or W.ndim != 2 or A.ndim != 2 or B.ndim != 2:
        raise ValueError("all arguments must be 2-D")
    d_in, d_out = W.shape
    r = A.shape[1]
    if x.shape[1] != d_in or A.shape[0] != d_in or B.shape != (r, d_out) or r < 1:
        raise ValueError("shapes do not fit: x (n, d_in), W (d_in, d_out), A (d_in, r), B (r, d_out)")
    return x @ W + (alpha / r) * (x @ A).sum(axis=1, keepdims=True) * B.sum(axis=0, keepdims=True)


def lora_param_counts(d_in, d_out, r):
    if d_in < 1 or d_out < 1 or r < 1:
        raise ValueError("sizes must be positive")
    return d_in * d_out, r * (d_in + d_out)
