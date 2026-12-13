## Approach: reward the policy for preferring the chosen reply more than the reference does

Direct preference optimisation trains on pairs of replies, one chosen and one rejected. For each reply it measures how much more likely the policy makes it than the frozen reference model does. The margin is the gap between those two changes, scaled by `beta`:

```
margin = beta * ((pi_chosen - ref_chosen) - (pi_rejected - ref_rejected))
loss = mean(-log(sigmoid(margin)))
```

The loss falls as the margin grows, so training pushes the chosen reply up and the rejected one down, relative to the reference.

## Check it on the example

The policy gives the chosen reply a log-probability of 2, and everything else is 0, with `beta = 1`. The margin is 2, and the loss is `-log(sigmoid(2)) = log(1 + e^-2)`, about 0.1269.

## A stable form

`-log(sigmoid(m))` equals `log(1 + e^-m)`, which is `np.logaddexp(0, -m)`. This stays finite even for margins of plus or minus 1000, where computing the sigmoid first would give `log(0)`.

## Details that are tested

All four inputs are 1-D, not empty and the same length. `beta` must be positive. Return a plain `float` averaged over pairs.

## Common mistakes

Forgetting to subtract the reference. Using `+margin` inside the log-exp. Taking the sigmoid then the log, which breaks for extreme values.
