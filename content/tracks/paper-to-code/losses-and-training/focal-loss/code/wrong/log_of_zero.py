import numpy as np


def focal_loss(logits, y, alpha=0.25, gamma=2.0):
    x = np.asarray(logits, dtype=float)
    y = np.asarray(y)
    signed = np.where(y == 1, x, -x)
    log_pt = np.log(1 / (1 + np.exp(-signed)))
    one_minus_pt = np.exp(-np.logaddexp(0.0, signed))
    alpha_t = np.where(y == 1, alpha, 1 - alpha)
    total = -(alpha_t * one_minus_pt ** gamma * log_pt).sum()
    return float(total / max(1, int((y == 1).sum())))
