import numpy as np


def rmsprop_step(x, g, s, lr=0.01, beta=0.9, eps=1e-8):
    x, g, s = (np.asarray(a, dtype=float) for a in (x, g, s))
    new_s = beta * s + (1 - beta) * g * g
    with np.errstate(all='ignore'):
        return x - lr * g / (np.sqrt(s) + eps), new_s
