import numpy as np


import numpy as np


def guided_noise(eps_uncond, eps_cond, w):
    u = np.asarray(eps_uncond, dtype=float)
    c = np.asarray(eps_cond, dtype=float)
    if u.shape != c.shape or u.size == 0:
        raise ValueError("eps_uncond and eps_cond must be non-empty arrays of the same shape")
    if not np.isfinite(w) or w < 0:
        raise ValueError("w must be a finite number >= 0")
    return u + min(w, 1.0) * (c - u)
