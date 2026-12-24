## The bug: only one array was reordered

`Xs = X[idx]` moves the rows, but `ys = y` keeps the labels in the old order, so row `i` of the shuffled inputs is paired with label `i` of the original. The pairing is broken and nothing crashes.

## The fix

Index both arrays with the same permutation: `ys = y[idx]`.

## How to find it yourself

Build a toy dataset where `y` is a simple function of `X`. After shuffling, check `y_batch == f(X_batch)`. If your data is real, pick one row, find its label in the original arrays and compare.

## The fixed function

```python
import numpy as np


def make_batches(X, y, batch_size, seed):
    X = np.asarray(X)
    y = np.asarray(y)
    rng = np.random.default_rng(seed)
    idx = rng.permutation(len(X))
    Xs = X[idx]
    ys = y[idx]
    return [(Xs[i:i + batch_size], ys[i:i + batch_size]) for i in range(0, len(X), batch_size)]
```
