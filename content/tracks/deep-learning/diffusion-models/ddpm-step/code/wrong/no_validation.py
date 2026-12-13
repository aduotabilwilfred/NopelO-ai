import numpy as np


import numpy as np


def ddpm_step(xt, t, eps_pred, z, betas):
    xt = np.asarray(xt, dtype=float)
    eps_pred = np.asarray(eps_pred, dtype=float)
    z = np.asarray(z, dtype=float)
    betas = np.asarray(betas, dtype=float)
    t = int(t)
    alphas = 1.0 - betas
    alpha_bars = np.cumprod(alphas)
    coef = betas[t] / np.sqrt(1.0 - alpha_bars[t])
    mean = (xt - coef * eps_pred) / np.sqrt(alphas[t])
    if t == 0:
        return mean
    return mean + np.sqrt(betas[t]) * z
