import numpy as np


def softmax(x, temperature=1.0, axis=-1):
    if temperature <= 0:
        raise ValueError('t')
    with np.errstate(all='ignore'):
        e = np.exp(np.asarray(x, dtype=float) / temperature)
        return e / e.sum(axis=axis, keepdims=True)
