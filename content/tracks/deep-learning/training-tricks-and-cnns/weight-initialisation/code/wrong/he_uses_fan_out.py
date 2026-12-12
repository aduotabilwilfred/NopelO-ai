import numpy as np


import numpy as np


def init_weights(fan_in, fan_out, scheme, z):
    z = np.asarray(z, dtype=float)
    if fan_in < 1 or fan_out < 1 or z.shape != (fan_in, fan_out):
        raise ValueError("z must have shape (fan_in, fan_out)")
    if scheme == "he":
        std = np.sqrt(2.0 / fan_out)
    elif scheme == "xavier":
        std = np.sqrt(2.0 / (fan_in + fan_out))
    elif scheme == "lecun":
        std = np.sqrt(1.0 / fan_in)
    else:
        raise ValueError("unknown scheme: " + str(scheme))
    return z * std
