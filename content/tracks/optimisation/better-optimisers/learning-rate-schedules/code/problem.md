Implement `cosine_lr(step, total_steps, lr_max, lr_min=0.0, warmup=0)`, the learning rate at a given step (counting from 0).

- For `step < warmup`: a linear ramp, `lr_max * (step + 1) / warmup`.
- After that: let `progress = (step - warmup) / (total_steps - warmup)`, clamped to at most 1, and return `lr_min + 0.5 * (lr_max - lr_min) * (1 + cos(pi * progress))`.

    cosine_lr(50, 100, 1.0)               # 0.5
    cosine_lr(0, 100, 1.0, warmup=10)     # 0.1

## Constraints

- Raise `ValueError` if `step` is negative, `warmup` is negative, `total_steps <= warmup`, or `lr_min > lr_max`.
- Past the end (`step >= total_steps`) the rate stays at `lr_min`.
- Return a plain `float`.
