## Two bugs in one function

1. It ignores `training`, so dropout also corrupts predictions at evaluation time.
2. It does not rescale the survivors. Zeroing a share `p` lowers the average activation by `(1 - p)`, so the layers after it see smaller inputs in training than at evaluation, or the other way round once the first bug is fixed.

## The fix

Return `x` unchanged when not training; otherwise use `x * mask / (1 - p)` (inverted dropout), so training and evaluation agree in expectation.

## How to find it yourself

Evaluate the same input twice. Differences mean randomness at evaluation time. Then check the mean of the output on a large array of ones: it should stay close to 1.

## The fixed function

```python
import numpy as np


def dropout(x, p, training, seed):
    x = np.asarray(x, dtype=float)
    if not (0 <= p < 1):
        raise ValueError("p must be in [0, 1)")
    if not training or p == 0:
        return x.copy()
    rng = np.random.default_rng(seed)
    mask = rng.random(x.shape) >= p
    return x * mask / (1 - p)
```
