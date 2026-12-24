`warmup_cosine_lr(step, total_steps, lr_max, warmup_steps)` returns the learning rate for a step numbered from 0 to `total_steps - 1`.

- During warmup (`step < warmup_steps`): `lr_max * (step + 1) / warmup_steps`.
- After warmup: cosine decay from `lr_max` down to 0, with `progress = (step - warmup_steps) / (total_steps - warmup_steps - 1)`, and `lr = 0.5 * lr_max * (1 + cos(pi * progress))`. If the denominator would be 0, use `progress = 0`.
- Raise `ValueError` for a step outside `0 <= step < total_steps`.

It currently wastes the first step and never reaches 0. Fix it.
