## The bug: statistics computed on rows the model should not see

`np.vstack([train, test])` mixes the test rows into the mean and standard deviation. The training features are now scaled by numbers that depend on the test data, and the evaluation looks better than the truth.

## The fix

Compute `mu` and `sd` from `train` alone and apply them to both arrays.

## How to find it yourself

Scale with a wildly different test set (for example multiplied by 100). The scaled training rows must not move. If they do, the test set is leaking in.

## The fixed function

```python
import numpy as np


def standardise_split(train, test):
    train = np.asarray(train, dtype=float)
    test = np.asarray(test, dtype=float)
    mu = train.mean(axis=0)
    sd = train.std(axis=0)
    sd = np.where(sd == 0, 1.0, sd)
    return (train - mu) / sd, (test - mu) / sd
```
