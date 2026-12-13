## Approach: warm up, then glide down along a cosine curve

Training often works better when the learning rate changes over time. Start small and ramp up (warm-up), then decay smoothly to a minimum. Two branches:

```
if step < warmup:
    return lr_max * (step + 1) / warmup
progress = min((step - warmup) / (total_steps - warmup), 1.0)
return lr_min + 0.5 * (lr_max - lr_min) * (1 + math.cos(math.pi * progress))
```

## Check it on the examples

At step 50 of 100 with no warm-up, `progress` is 0.5, `cos(pi/2)` is 0, and the rate is exactly halfway between the limits: 0.5. With a warm-up of 10, step 0 is `1 * (0 + 1) / 10`, which is 0.1.

## The shape of the curve

Cosine starts flat, falls fastest in the middle, and flattens again at the end. At `progress = 0` the rate is `lr_max`, and at `progress = 1` it reaches `lr_min`.

## Details that are tested

After the end of the schedule (`step >= total_steps`), clamp `progress` to 1 so the rate stays at `lr_min`. Raise `ValueError` for a negative step or warm-up, `total_steps <= warmup` (which would divide by zero), or `lr_min > lr_max`. Return a plain `float`.

## Common mistakes

Starting the warm-up at 0, so the first step has rate 0 and learns nothing. Measuring progress from step 0 instead of from the end of warm-up. Letting the rate continue past the end and climb back up.
