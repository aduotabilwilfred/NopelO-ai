## Approach: shrink the whole gradient, keep its direction

An occasional enormous gradient can throw training far off course. Clipping by norm limits the overall length of the gradient to `max_norm` without changing the direction it points:

```
norm = np.sqrt((a * a).sum())
if norm > max_norm:
    a = a * (max_norm / norm)
```

## Check it on the example

[3, 4] has length 5. With `max_norm = 1`, the scale factor is 1/5, giving [0.6, 0.8], which has length 1. With `max_norm = 10` the gradient is already short enough and comes back unchanged.

## One norm for everything

Use the length of all the entries together, summing over every axis, not a separate norm per row. The gradient is treated as one long vector, so clipping changes its size but never the relative size of its parts.

## Edge cases

A zero gradient has norm 0, which is not above `max_norm`, so it is returned as zeros and there is no division by zero. Raise `ValueError` if `max_norm` is not positive. Work on a float copy so the caller's array is never changed.

## Where it is used

Training recurrent networks and large language models often clips the gradient norm to 1 for stability.

## Common mistakes

Clipping each entry separately, which changes the direction. Scaling up a short gradient to `max_norm`. Modifying the input in place.
