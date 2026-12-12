import numpy as np


def rmsprop_step(x, g, s, lr=0.01, beta=0.9, eps=1e-8):
    x = np.asarray(x, dtype=float)
    g = np.asarray(g, dtype=float)
    s = np.asarray(s, dtype=float)
    new_s = beta * s + (1 - beta) * g * g
    new_x = x - lr * g / (np.sqrt(new_s) + eps)
    return new_x, new_s
