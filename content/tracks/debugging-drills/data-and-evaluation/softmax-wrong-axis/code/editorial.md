## The bug: normalising across examples

With a `(batch, classes)` array, `axis=0` runs down the batch. Each class column is turned into a distribution over *examples*, so one example always gets probability 1, and the answer for one example depends on the others.

## The fix

Use `axis=1`, across the classes of each row, for the max subtraction and the sum.

## How to find it yourself

Print `probs.sum(axis=1)`. Anything other than all ones is wrong. A batch of one example is another quick test.

## The fixed function

```python
import numpy as np


def predict(logits):
    z = np.asarray(logits, dtype=float)
    z = z - z.max(axis=1, keepdims=True)
    e = np.exp(z)
    probs = e / e.sum(axis=1, keepdims=True)
    return probs, probs.argmax(axis=1)
```
