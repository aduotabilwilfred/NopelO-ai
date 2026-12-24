## The two off-by-ones

1. Warmup used `step / warmup_steps`, which is 0 at step 0, so the first update is wasted. With steps counted from 0, the right value is `(step + 1) / warmup_steps`, which reaches `lr_max` on the last warmup step.
2. Decay used `total_steps - warmup_steps` as the length, but the final step is `total_steps - 1`, so progress stops short of 1 and the last rate is above the floor. Dividing by `total_steps - warmup_steps - 1` makes the last step land exactly on progress 1.

## How to find it yourself

Print the learning rate at the four points that matter: the first step, the last warmup step, the first decay step and the last step. Off-by-ones show up immediately there, and they are invisible on a plot of 10,000 steps.

## The fixed function

```python
import math


def warmup_cosine_lr(step, total_steps, lr_max, warmup_steps):
    if step < 0 or step >= total_steps:
        raise ValueError("step out of range")
    if step < warmup_steps:
        return lr_max * (step + 1) / warmup_steps
    denom = total_steps - warmup_steps - 1
    progress = (step - warmup_steps) / denom if denom > 0 else 0.0
    return 0.5 * lr_max * (1 + math.cos(math.pi * progress))
```
