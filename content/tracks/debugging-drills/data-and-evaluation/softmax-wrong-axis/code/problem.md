`predict(logits)` takes a `(batch, classes)` array and returns `(probs, classes)`:

- `probs`: softmax over the classes of each row, so each row sums to 1. It must not overflow for large logits.
- `classes`: the predicted class of each row (an integer array of shape `(batch,)`).

The version below normalises over the wrong axis. Fix it.
