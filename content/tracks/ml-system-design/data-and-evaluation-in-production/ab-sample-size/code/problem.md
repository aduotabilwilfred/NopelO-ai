Implement `sample_size_per_arm(p_base, lift, z_alpha=1.96, z_power=0.84)`.

- `p2 = p_base + lift`.
- `n = (z_alpha + z_power)**2 * (p_base*(1-p_base) + p2*(1-p2)) / lift**2`.
- Return `n` rounded **up** to a whole number, as a Python `int`.

    sample_size_per_arm(0.10, 0.02)    # 3834

## Constraints

- `0 < p_base < 1`, `lift != 0`, and `0 < p_base + lift < 1`. Raise `ValueError` otherwise. A negative lift is allowed (a drop).
