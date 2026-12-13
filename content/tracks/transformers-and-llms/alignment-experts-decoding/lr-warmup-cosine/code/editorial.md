## Approach: ramp up, glide down, then hold at the floor

Large models are trained with a schedule: a short linear warm-up to avoid early instability, a smooth cosine decay, and a minimum after the end. Three cases:

```
if step < warmup:
    return max_lr * (step + 1) / warmup
if step >= total:
    return min_lr
p = (step - warmup) / (total - warmup)
return min_lr + 0.5 * (max_lr - min_lr) * (1 + cos(pi * p))
```

## Check it on the examples

With `warmup = 10`, `total = 100` and `max_lr = 1`: step 4 is `1 * 5 / 10 = 0.5`. At step 55 the progress is `45 / 90 = 0.5`, and `cos(pi / 2)` is 0, so the rate is halfway: 0.5.

## Why step + 1

If warm-up started at `step / warmup`, the very first step would have a rate of exactly 0 and learn nothing.

## Details that are tested

Return a plain `float`. Raise `ValueError` if `step`, `warmup` or `total` is not an integer, if `step < 0` or `warmup < 0`, if `total <= warmup`, or unless `0 <= min_lr <= max_lr`. A warm-up of 0 skips straight to the cosine.

## Common mistakes

Measuring progress from step 0 rather than from the end of warm-up. Letting the rate rise again after `total`. Forgetting `min_lr` in the cosine.
