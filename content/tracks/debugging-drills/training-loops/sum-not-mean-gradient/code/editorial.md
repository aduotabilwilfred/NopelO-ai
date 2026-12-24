## The bug: a sum where a mean was meant

`2 * X.T @ err` adds up the contribution of every sample, so the gradient is proportional to the batch size. With the same learning rate, a batch ten times larger takes a step ten times larger.

## The fix

`grad = 2 * X.T @ err / len(y)`: the gradient of the mean loss, which has the same scale for any batch size.

## How to find it yourself

Call the step function with the batch repeated twice. A correct mean gradient gives the identical update.

## The fixed function

```python
import numpy as np


def sgd_step(w, X, y, lr):
    X = np.asarray(X, dtype=float)
    y = np.asarray(y, dtype=float)
    w = np.asarray(w, dtype=float)
    err = X @ w - y
    grad = 2 * X.T @ err / len(y)
    return w - lr * grad
```
