import numpy as np


import numpy as np


def _silu(z):
    out = np.empty_like(z)
    pos = z >= 0
    out[pos] = z[pos] / (1.0 + np.exp(-z[pos]))
    e = np.exp(z[~pos])
    out[~pos] = z[~pos] * e / (1.0 + e)
    return out


def swiglu_ffn(x, W_gate, W_up, W_down):
    x = np.asarray(x, dtype=float)
    W_gate = np.asarray(W_gate, dtype=float)
    W_up = np.asarray(W_up, dtype=float)
    W_down = np.asarray(W_down, dtype=float)
    return (_silu(x @ W_gate) * (x @ W_up)) @ W_down
