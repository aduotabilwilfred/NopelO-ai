## The bug: the denominators are swapped

Precision is about the **predictions**: of the cases I flagged, how many were real? Recall is about the **reality**: of the real cases, how many did I find? The code divided by the opposite counts.

## The fix

`precision = tp / predicted`, `recall = tp / actual`. Guard against a zero denominator.

## How to find it yourself

Use the extreme case: flag everything. Recall must be 1 (you found every real case) and precision must equal the positive rate.

## The fixed function

```python
import numpy as np


def precision_recall(y_true, y_pred):
    y_true = np.asarray(y_true)
    y_pred = np.asarray(y_pred)
    tp = np.sum((y_true == 1) & (y_pred == 1))
    actual = np.sum(y_true == 1)
    predicted = np.sum(y_pred == 1)
    precision = tp / predicted if predicted else 0.0
    recall = tp / actual if actual else 0.0
    return float(precision), float(recall)
```
