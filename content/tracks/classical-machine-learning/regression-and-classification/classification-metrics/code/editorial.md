## Approach: count the four kinds of outcome

Compare predictions with the truth and count how many fall in each box, taking class 1 as "positive":

```
tp = ((y_true == 1) & (y_pred == 1)).sum()   # true positives
fp = ((y_true == 0) & (y_pred == 1)).sum()   # false alarms
fn = ((y_true == 1) & (y_pred == 0)).sum()   # misses
```

Accuracy is the share of correct predictions. Precision is how many of the predicted positives were right, `tp / (tp + fp)`. Recall is how many of the real positives were found, `tp / (tp + fn)`. F1 is their harmonic mean, `2 * p * r / (p + r)`.

## Check it on the example

Of 10 items, 3 positives were caught, 1 was a false alarm, 2 positives were missed, and 4 negatives were right. Accuracy is 7/10 = 0.7. Precision is 3/4 = 0.75. Recall is 3/5 = 0.6. F1 is 2 * 0.75 * 0.6 / 1.35 = 0.6667.

## Why accuracy is not enough

If 99% of items are negative, a model that always says "negative" is 99% accurate and finds nothing. Precision and recall show that: recall would be 0.

## Zero denominators

If the model never predicts 1, precision divides by zero. If there are no true 1s, so does recall. If both are zero, F1 does too. The problem asks for 0.0 in each case, never `nan`.

## Details that are tested

Raise `ValueError` for non-1-D, empty or unequal-length inputs, or labels other than 0 and 1.

## Common mistakes

Swapping precision and recall. Using the arithmetic mean for F1. Dividing before checking for zero.
