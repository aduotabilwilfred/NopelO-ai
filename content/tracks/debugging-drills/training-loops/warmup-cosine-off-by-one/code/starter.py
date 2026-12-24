import math


def warmup_cosine_lr(step, total_steps, lr_max, warmup_steps):
    if step < 0 or step >= total_steps:
        raise ValueError("step out of range")
    if step < warmup_steps:
        return lr_max * step / warmup_steps
    progress = (step - warmup_steps) / max(1, total_steps - warmup_steps)
    return 0.5 * lr_max * (1 + math.cos(math.pi * progress))
