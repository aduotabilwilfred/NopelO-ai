import numpy as np


def softmax(x, temperature=1.0, axis=-1):
    if temperature <= 0:
        raise ValueError('t')
    z = np.asarray(x, dtype=float) / temperature
    e = np.exp(z - z.max())
    return e / e.sum()
