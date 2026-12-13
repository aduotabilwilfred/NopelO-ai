import numpy as np


import math


def lr_warmup_cosine(step, warmup, total, max_lr, min_lr=0.0):
    for v in (step, warmup, total):
        if int(v) != v:
            raise ValueError("step, warmup and total must be integers")
    if step < 0 or warmup < 0 or total <= warmup or not (0.0 <= min_lr <= max_lr):
        raise ValueError("need step >= 0, 0 <= warmup < total and 0 <= min_lr <= max_lr")
    if step < warmup:
        return max_lr * (step + 1) / warmup
    if step >= total:
        return float(min_lr)
    progress = (step - warmup) / (total - warmup)
    return float(min_lr + 0.5 * (max_lr - min_lr) * (1.0 + math.cos(2 * math.pi * progress)))
