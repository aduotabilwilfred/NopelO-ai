## Approach: improve the policy, but not too far in one go

PPO updates a policy using data collected by an older version of it. The ratio `new probability / old probability` says how much the update has changed an action's chance. If that ratio gets too far from 1, the old data stops being a reliable guide, so PPO clips it.

```
ratio = np.exp(logp_new - logp_old)
unclipped = ratio * adv
clipped = np.clip(ratio, 1 - clip_eps, 1 + clip_eps) * adv
return float(np.minimum(unclipped, clipped).mean())
```

Taking the smaller of the two makes the objective pessimistic, so there is no reward for pushing the ratio beyond the clip range in a helpful direction.

## Check it on the example

The new log-probability is `log(1.5)` and the old is 0, so the ratio is 1.5. With advantage 2: the unclipped value is 3, and the clipped ratio is 1.2, giving 2.4. The minimum is 2.4.

## Why it works both ways

For a positive advantage, the objective stops growing once the ratio passes `1 + eps`. For a negative advantage, the minimum picks the more negative option, so a ratio that has dropped too far still carries the penalty.

## Details that are tested

All three arrays are 1-D, not empty and the same length. `clip_eps` must be in [0, 1). Return a plain `float`, averaged over the steps.

## Common mistakes

Using `max` instead of `min`. Clipping the advantage instead of the ratio. Subtracting probabilities rather than log-probabilities before `exp`.
