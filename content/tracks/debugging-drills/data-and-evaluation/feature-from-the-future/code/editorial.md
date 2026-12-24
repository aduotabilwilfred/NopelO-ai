## The bug: an off-by-one that lets the target into its own feature

`x[lo:t + 1]` includes `x[t]`, the value being predicted at time `t`. A model fed this feature can nearly copy the answer, so offline metrics look superb, and in production the value does not exist yet.

## The fix

End the slice at `t`: `x[max(0, t - window):t]`.

## How to find it yourself

Perturb the series from `t` onward and recompute. If the feature at `t` changes, it depends on `t` or the future.

## The fixed function

```python
import numpy as np


def trailing_mean(series, window):
    x = np.asarray(series, dtype=float)
    out = np.zeros(x.size)
    for t in range(1, x.size):
        lo = max(0, t - window)
        out[t] = x[lo:t].mean()
    return out
```
