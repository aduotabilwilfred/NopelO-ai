## Approach: measure the gap in training standard deviations

Compare per-feature means, and scale by the training spread, since that is the scale the model learned.

```
gap = np.abs(S.mean(0) - T.mean(0))
sd = T.std(0)
out = gap / sd           # where sd > 0
```

## Check it on the example

Feature 0: training mean 2, std 1, serving mean 5, so skew = 3. Feature 1 is constant 0 in both: skew 0.

## Details that are tested

`np.std` is the population version. A constant training feature has no scale: unchanged gives 0, changed gives `inf`. Mismatched columns or empty inputs raise `ValueError`.

## Common mistakes

Dividing by the serving std. Using the sample std (`ddof=1`). Dropping the absolute value. Producing nan from 0 / 0.
