## Loss

Subtract each row's largest logit, then take the log-softmax. `take_along_axis` picks the entry of the right token at every position.

```
shifted = logits - logits.max(axis=-1, keepdims=True)
logp = shifted - np.log(np.exp(shifted).sum(axis=-1, keepdims=True))
picked = np.take_along_axis(logp, targets[..., None], axis=-1)
```

## Gradient

For one position, the derivative of `log Σ exp(z)` is softmax(z) and the derivative of `-z[target]` is minus the one-hot row. Add them and divide by the number of positions.
