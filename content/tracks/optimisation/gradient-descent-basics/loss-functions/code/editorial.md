## Approach: squared error for small mistakes, straight line for big ones

Squared error punishes large errors very hard, so one outlier can dominate. Huber loss uses the squared shape for small residuals, and switches to a straight line beyond `delta`, so outliers count but do not take over.

```
a = np.abs(t - p)
cost = np.where(a <= delta, 0.5 * a * a, delta * (a - 0.5 * delta))
return cost.mean()
```

## Check it on the example

Targets [1, 2] and predictions [1.5, 5] give residuals of size 0.5 and 3. The first is small, so it costs 0.5 * 0.25 = 0.125. The second is large, so it costs 1 * (3 - 0.5) = 2.5. The mean is 1.3125. Under squared error the second would have cost 4.5.

## Why the two pieces join smoothly

At `a = delta`, the quadratic gives `0.5 * delta²` and the linear part gives `delta * (delta - 0.5 * delta)`, which is the same. The slope matches too, so the loss has no kink there.

## Details that are tested

Inputs must have the same shape and not be empty, and `delta` must be positive. Raise `ValueError` otherwise. Return a plain `float`.

## Why `np.where`

It computes both branches for every item and picks one. That is fine here because neither branch can blow up.

## Common mistakes

Using `a` instead of `a - 0.5 * delta` in the linear part. Forgetting the 0.5 on the quadratic. Summing instead of averaging.
