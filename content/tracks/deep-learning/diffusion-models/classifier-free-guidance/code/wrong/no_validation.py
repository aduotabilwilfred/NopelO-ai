import numpy as np


import numpy as np


def guided_noise(eps_uncond, eps_cond, w):
    u = np.asarray(eps_uncond, dtype=float)
    c = np.asarray(eps_cond, dtype=float)
    if u.shape != c.shape or u.size == 0:
        raise ValueError("eps_uncond and eps_cond must be non-empty arrays of the same shape")
    return u + w * (c - u)
