import numpy as np


import math


def cosine_lr(step, total_steps, lr_max, lr_min=0.0, warmup=0):
    if step < 0 or warmup < 0 or total_steps <= warmup or lr_min > lr_max:
        raise ValueError('bad')
    if step < warmup:
        return float(lr_max * step / warmup)
    progress = min((step - warmup) / (total_steps - warmup), 1.0)
    return float(lr_min + 0.5 * (lr_max - lr_min) * (1 + math.cos(math.pi * progress)))
