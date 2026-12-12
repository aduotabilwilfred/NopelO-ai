import numpy as np


def adam_step(x, g, m, v, t, lr=0.001, beta1=0.9, beta2=0.999, eps=1e-8):
    if t < 1:
        raise ValueError('t')
    x, g, m, v = (np.asarray(a, dtype=float) for a in (x, g, m, v))
    nm = beta1 * m + (1 - beta1) * g
    nv = beta2 * v + (1 - beta2) * g * g
    return x - lr * (nm / (1 - beta1 ** (t - 1) + 1e-12)) / (np.sqrt(nv / (1 - beta2 ** (t - 1) + 1e-12)) + eps), nm, nv
