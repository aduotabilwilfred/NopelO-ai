import numpy as np


import numpy as np


def rms_norm(x, gain, eps=1e-6):
    x = np.asarray(x, dtype=float)
    gain = np.asarray(gain, dtype=float)
    if x.ndim != 2 or gain.shape != (x.shape[1],):
        raise ValueError("x must be (n, d) and gain must be (d,)")
    xc = x - x.mean(axis=1, keepdims=True)
    rms = np.sqrt(np.mean(xc ** 2, axis=1, keepdims=True) + eps)
    return xc / rms * gain
