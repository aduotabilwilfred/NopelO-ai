import numpy as np


def ddpm_step(xt, t, eps_pred, z, betas):
    # remove the predicted noise, then add fresh noise unless t == 0
    raise NotImplementedError
