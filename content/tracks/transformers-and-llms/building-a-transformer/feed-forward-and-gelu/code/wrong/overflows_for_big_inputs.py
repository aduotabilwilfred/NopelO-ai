import numpy as np


def gelu(x):
    x = np.asarray(x, dtype=float)
    with np.errstate(all='ignore'):
        return 0.5 * x * (1.0 + (np.exp(2 * np.sqrt(2.0 / np.pi) * (x + 0.044715 * x ** 3)) - 1) / (np.exp(2 * np.sqrt(2.0 / np.pi) * (x + 0.044715 * x ** 3)) + 1))


def feed_forward(x, W1, b1, W2, b2):
    x, W1, b1, W2, b2 = (np.asarray(a, dtype=float) for a in (x, W1, b1, W2, b2))
    if x.ndim != 2 or W1.shape[0] != x.shape[1] or b1.shape != (W1.shape[1],) or W2.shape[0] != W1.shape[1] or b2.shape != (W2.shape[1],):
        raise ValueError('shapes')
    return gelu(x @ W1 + b1) @ W2 + b2
