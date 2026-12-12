import numpy as np


def softmax(x, temperature=1.0, axis=-1):
    z = np.asarray(x, dtype=float) / temperature
    e = np.exp(z - np.max(z, axis=axis, keepdims=True))
    return e / e.sum(axis=axis, keepdims=True)
