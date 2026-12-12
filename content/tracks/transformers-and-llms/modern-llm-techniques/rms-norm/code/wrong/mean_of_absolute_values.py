import numpy as np


import numpy as np


def rms_norm(x, gain, eps=1e-6):
    x = np.asarray(x, dtype=float)
    gain = np.asarray(gain, dtype=float)
    if x.ndim != 2 or gain.shape != (x.shape[1],):
        raise ValueError("x must be (n, d) and gain must be (d,)")
    rms = np.sqrt(np.mean(np.abs(x), axis=1, keepdims=True) ** 2 + eps)
    return x / rms * gain
