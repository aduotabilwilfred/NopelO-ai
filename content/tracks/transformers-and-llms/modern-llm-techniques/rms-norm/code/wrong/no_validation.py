import numpy as np


import numpy as np


def rms_norm(x, gain, eps=1e-6):
    x = np.asarray(x, dtype=float)
    gain = np.asarray(gain, dtype=float)
    rms = np.sqrt(np.mean(x ** 2, axis=1, keepdims=True) + eps)
    return x / rms * gain
