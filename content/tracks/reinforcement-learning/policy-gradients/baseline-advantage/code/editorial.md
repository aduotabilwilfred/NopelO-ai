## Approach: subtract a baseline from the returns

REINFORCE weights each step's direction by the return that followed. That works but is noisy: if every return is large and positive, every action looks good. Subtracting a baseline, often the average return, turns the weight into an advantage. Actions that did better than expected get pushed up, and worse ones get pushed down.

```
advantage = returns - baseline
grad = (advantage[:, None] * (onehot - p)).mean(axis=0)
```

Here `p` is the softmax of the logits and `onehot - p` is the gradient of the log-probability of the chosen action.

## Check it on the example

Two actions with equal logits, so `p = [0.5, 0.5]`. Actions 0 and 1 were taken, with returns 3 and 1 and a baseline of 2. The advantages are +1 and -1. Step 0 gives `1 * [0.5, -0.5]`, and step 1 gives `-1 * [-0.5, 0.5]`, which is also `[0.5, -0.5]`. The mean is [0.5, -0.5].

## Why it is fair

A baseline that does not depend on the action does not change the expected gradient. It only reduces its variance, which makes learning steadier.

## Details that are tested

`baseline` can be a single number or an array with one entry per step. Raise `ValueError` for anything else. Use a stable softmax by subtracting the maximum logit first. Actions must be integers in `[0, len(theta))`.

## Common mistakes

Broadcasting a baseline array of the wrong length. Subtracting the baseline from `onehot - p` instead of the returns. Computing the softmax without the shift.
