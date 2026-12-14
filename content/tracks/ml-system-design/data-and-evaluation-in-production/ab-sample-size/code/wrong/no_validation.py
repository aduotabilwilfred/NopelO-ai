import numpy as np


def sample_size_per_arm(p_base, lift, z_alpha=1.96, z_power=0.84):
    p2 = p_base + lift
    var = p_base * (1 - p_base) + p2 * (1 - p2)
    n = (z_alpha + z_power) ** 2 * var / lift ** 2
    return int(np.ceil(n - 1e-9))
