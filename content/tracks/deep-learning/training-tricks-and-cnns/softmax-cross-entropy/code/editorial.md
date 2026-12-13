## Approach: work in log-probabilities and shift the logits first

Softmax turns scores into probabilities, and cross-entropy is the negative log of the probability given to the right class. Computing `softmax` and then `log` is unsafe, since `exp(1000)` overflows. Subtract each row's maximum first, then use the log directly:

```
shifted = logits - logits.max(axis=1, keepdims=True)
log_probs = shifted - np.log(np.exp(shifted).sum(axis=1, keepdims=True))
loss = -log_probs[np.arange(n), y].mean()
```

Subtracting a constant from every score in a row does not change the softmax, but it keeps the largest exponent at 0.

## The gradient

The gradient of the loss with respect to the logits is the predicted probabilities minus the one-hot truth, divided by `n` for the mean:

```
grad = np.exp(log_probs)
grad[np.arange(n), y] -= 1
return loss, grad / n
```

## Check it on the example

Logits [0, 0] give probabilities 0.5 and 0.5. For label 0 the loss is `-log(0.5) = 0.6931`. The gradient is [0.5 - 1, 0.5] = [-0.5, 0.5].

## Details that are tested

Return the loss as a plain `float`. Raise `ValueError` if `logits` is not 2-D, `y` is not 1-D with the same length, or any label is not an integer from 0 to `c - 1`. Huge logits like 1000 must stay finite.

## Common mistakes

Computing softmax first and then taking the log. Forgetting the `1/n`. Using the one-hot matrix instead of indexing, which wastes memory.
