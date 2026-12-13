import numpy as np


import numpy as np


def ppo_clip_objective(logp_new, logp_old, advantages, clip_eps):
    new = np.asarray(logp_new, dtype=float)
    old = np.asarray(logp_old, dtype=float)
    adv = np.asarray(advantages, dtype=float)
    if new.ndim != 1 or new.size < 1 or old.shape != new.shape or adv.shape != new.shape:
        raise ValueError("inputs must be 1-D arrays of the same non-zero length")
    if not 0.0 <= clip_eps < 1.0:
        raise ValueError("clip_eps must be in [0, 1)")
    ratio = np.exp(old - new)
    unclipped = ratio * adv
    clipped = np.clip(ratio, 1.0 - clip_eps, 1.0 + clip_eps) * adv
    return float(np.minimum(unclipped, clipped).mean())
