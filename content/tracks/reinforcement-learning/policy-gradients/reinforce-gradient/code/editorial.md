## Approach: make rewarded actions more likely

For a softmax policy over logits `theta`, the gradient of the log-probability of action `a` has a tidy form: the one-hot vector for `a` minus the probabilities. Weight that by the return that followed, and average over the steps:

```
z = theta - theta.max()
p = np.exp(z) / np.exp(z).sum()
grad = (returns[:, None] * (onehot - p)).mean(axis=0)
```

Where the return was high, the logit of the action taken goes up and the others go down.

## Check it on the example

Equal logits give `p = [0.5, 0.5]`. One step took action 0 and got a return of 2. The direction is `[1, 0] - [0.5, 0.5] = [0.5, -0.5]`, and scaling by 2 gives [1, -1].

## The stable softmax

Subtract the largest logit before exponentiating. It does not change the probabilities, but it keeps the exponentials from overflowing when logits are very large.

## Building the one-hot rows

```
onehot = np.zeros((T, theta.size))
onehot[np.arange(T), actions] = 1.0
```

## Details that are tested

`theta` is 1-D, `actions` and `returns` are 1-D with equal non-zero length, and the actions are integers in `[0, len(theta))`, with no negatives. Raise `ValueError` otherwise.

## Common mistakes

Forgetting to subtract `p`. Summing instead of averaging. Using a plain softmax and getting `nan` for large logits.
