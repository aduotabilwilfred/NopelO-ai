import numpy as np


def layer_norm(x, gamma, beta, eps=1e-5):
    x = np.asarray(x, dtype=float)
    m = x.mean(axis=-1, keepdims=True)
    v = x.var(axis=-1, keepdims=True)
    out = (x - m) / np.sqrt(v + eps)
    return out * np.asarray(gamma, dtype=float)[..., :x.shape[-1]] + np.asarray(beta, dtype=float)[..., :x.shape[-1]]
