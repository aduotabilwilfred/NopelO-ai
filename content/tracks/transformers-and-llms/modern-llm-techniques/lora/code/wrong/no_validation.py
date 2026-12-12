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
    return x @ W + (alpha / r) * ((x @ A) @ B)


def lora_param_counts(d_in, d_out, r):
    return d_in * d_out, r * (d_in + d_out)
