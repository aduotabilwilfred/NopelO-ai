## The bug: statistics over the wrong axis

With `axis=1`, each *example* is standardised across its own features. Batch normalisation is meant to standardise each *feature* across the batch, so it can keep a stable scale for the next layer however the examples vary.

## The fix

`mean(axis=0)` and `var(axis=0)`. Epsilon inside the square root keeps a constant feature (variance 0) finite.

## How to find it yourself

After normalising with `gamma = 1` and `beta = 0`, print `out.mean(axis=0)` and `out.var(axis=0)`. They should be about 0 and 1 for every feature.

## The fixed function

```python
import numpy as np


def batch_norm(x, gamma, beta, eps=1e-5):
    x = np.asarray(x, dtype=float)
    mu = x.mean(axis=0, keepdims=True)
    var = x.var(axis=0, keepdims=True)
    xhat = (x - mu) / np.sqrt(var + eps)
    return gamma * xhat + beta
```
