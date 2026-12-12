import numpy as np


def clip_by_norm(g, max_norm):
    if max_norm <= 0:
        raise ValueError('max_norm')
    return np.clip(np.array(g, dtype=float), -max_norm, max_norm)
