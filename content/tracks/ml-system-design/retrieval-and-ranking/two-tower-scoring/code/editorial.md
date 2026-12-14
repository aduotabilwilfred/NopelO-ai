## Approach: a stable log-softmax over each row

The scores of every user against every item are `U @ V.T`. The right answer for row `i` is column `i`, so take its log-probability from the diagonal.

```
logits = U @ V.T / temperature
shifted = logits - logits.max(axis=1, keepdims=True)
logp = shifted - np.log(np.exp(shifted).sum(axis=1, keepdims=True))
return -np.mean(np.diag(logp))
```

## Check it on the example

Logits [[1, 0], [0, 1]]. Each row gives the right item e / (e + 1) = 0.731, so the loss is -ln(0.731) = 0.313.

## Details that are tested

Softmax runs over rows (items for each user), not columns. A temperature below 1 sharpens the scores. Scores of 1000 must not overflow. A batch of one has no negatives and a loss of 0.

## Common mistakes

Taking the softmax over columns. Skipping the max subtraction. Using the mean of the diagonal logits instead of its log-probabilities.
