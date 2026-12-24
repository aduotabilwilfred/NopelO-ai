## The bug: two parameters, two different error signals

The weights use `p - y` but the bias uses `y - p`. Because the bias is subtracted, it moves toward the wrong class. When the data is centred this barely matters, because the bias should stay near zero; when the boundary is away from the origin the bias runs away.

## The fix

`gb = np.mean(p - y)`. The weight gradient is `X.T @ (p - y) / n` and the bias is the gradient with a feature that is always 1, so the same error appears in both.

## How to find it yourself

Take a batch that is mostly class 1 with zero features: the only thing that can move the predictions is the bias, and it should go up. Print it after one step. A finite-difference check on each parameter separately also catches a sign error immediately.

## The fixed function

```python
import numpy as np


def train_logistic(X, y, lr, steps):
    X = np.asarray(X, dtype=float)
    y = np.asarray(y, dtype=float)
    n, d = X.shape
    w = np.zeros(d)
    b = 0.0
    for _ in range(steps):
        p = 1.0 / (1.0 + np.exp(-(X @ w + b)))
        gw = X.T @ (p - y) / n
        gb = np.mean(p - y)
        w = w - lr * gw
        b = b - lr * gb
    return w, b
```
