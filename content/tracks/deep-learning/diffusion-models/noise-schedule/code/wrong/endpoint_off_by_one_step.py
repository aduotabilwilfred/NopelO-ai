import numpy as np


import numpy as np


def noise_schedule(T, beta_start=1e-4, beta_end=0.02):
    if int(T) != T or T < 1 or not (0.0 < beta_start <= beta_end < 1.0):
        raise ValueError("need an integer T >= 1 and 0 < beta_start <= beta_end < 1")
    betas = np.linspace(beta_start, beta_end, int(T) + 1)[:int(T)]
    alphas = 1.0 - betas
    return np.cumprod(alphas)
