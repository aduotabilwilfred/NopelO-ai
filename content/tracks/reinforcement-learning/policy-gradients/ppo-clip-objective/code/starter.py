import numpy as np


def ppo_clip_objective(logp_new, logp_old, advantages, clip_eps):
    # ratio, clipped ratio, elementwise minimum, mean
    raise NotImplementedError
