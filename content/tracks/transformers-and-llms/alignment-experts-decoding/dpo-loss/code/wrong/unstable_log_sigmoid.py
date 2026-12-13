import numpy as np


import numpy as np


def dpo_loss(pi_chosen, pi_rejected, ref_chosen, ref_rejected, beta):
    arrs = [np.asarray(a, dtype=float) for a in (pi_chosen, pi_rejected, ref_chosen, ref_rejected)]
    if arrs[0].ndim != 1 or arrs[0].size < 1 or any(a.shape != arrs[0].shape for a in arrs):
        raise ValueError("all four inputs must be 1-D arrays of the same non-zero length")
    if not beta > 0:
        raise ValueError("beta must be positive")
    pc, pr, rc, rr = arrs
    margin = beta * ((pc - rc) - (pr - rr))
    return float(np.log(1.0 + np.exp(-margin)).mean())
