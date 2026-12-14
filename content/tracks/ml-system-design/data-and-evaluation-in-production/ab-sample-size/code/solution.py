import numpy as np


def sample_size_per_arm(p_base, lift, z_alpha=1.96, z_power=0.84):
    p2 = p_base + lift
    if not (0 < p_base < 1) or lift == 0 or not (0 < p2 < 1):
        raise ValueError("rates must be inside (0, 1) and the lift must be non-zero")
    var = p_base * (1 - p_base) + p2 * (1 - p2)
    n = (z_alpha + z_power) ** 2 * var / lift ** 2
    return int(np.ceil(n - 1e-9))
