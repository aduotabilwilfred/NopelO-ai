Implement `lr_warmup_cosine(step, warmup, total, max_lr, min_lr=0.0)` and return the learning rate (a Python float) for a training step.

- `step < warmup`: `max_lr * (step + 1) / warmup`
- `step >= total`: `min_lr`
- otherwise, with `p = (step - warmup) / (total - warmup)`: `min_lr + 0.5 * (max_lr - min_lr) * (1 + cos(pi * p))`

    lr_warmup_cosine(4, 10, 100, 1.0)     # 0.5
    lr_warmup_cosine(55, 10, 100, 1.0)    # 0.5

## Constraints

- Raise `ValueError` if `step`, `warmup` or `total` is not an integer, if `step < 0`, `warmup < 0`, or `total <= warmup`, or unless `0 <= min_lr <= max_lr`.
