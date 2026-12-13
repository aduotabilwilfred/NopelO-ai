## Approach: penalise a router that sends most tokens to a few experts

In a mixture of experts, a router picks which experts see each token. If it favours a handful, the others never train. The balancing loss multiplies two quantities per expert: `f`, the share of tokens whose top choice it is, and `P`, its average router probability.

```
chosen = np.argmax(probs, axis=1)
f = np.bincount(chosen, minlength=E) / N
P = probs.mean(axis=0)
return E * np.sum(f * P)
```

It is smallest when both are spread evenly, and the scale factor `E` makes a perfectly balanced router score exactly 1.

## Check it on the example

Two tokens with rows [0.9, 0.1] and [0.6, 0.4]. Both pick expert 0, so `f = [1, 0]`. The average probabilities are `P = [0.75, 0.25]`. The loss is `2 * (1 * 0.75 + 0) = 1.5`, above 1 because the routing is lopsided.

## Why two terms

`f` is a hard count and cannot be differentiated, but `P` can, and the two are correlated. Multiplying them lets gradients flow through `P` while `f` supplies the weighting.

## Details that are tested

Ties in the largest probability go to the lower index, which `argmax` does. Raise `ValueError` unless `probs` is 2-D, with non-negative rows that sum to 1. Return a plain `float`.

## Common mistakes

Using `P` for both terms. Forgetting the factor `E`. Using `minlength` incorrectly, so experts nobody chose are missing.
