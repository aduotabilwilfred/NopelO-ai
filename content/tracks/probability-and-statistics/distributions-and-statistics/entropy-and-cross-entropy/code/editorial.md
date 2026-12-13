## Approach: the average surprise of reality under your beliefs

If `p` is the true distribution and `q` is what you believe, the cross-entropy is the average number of nats of surprise you suffer: `-sum(p * log(q))`. It is the standard loss for classification.

```
used = P > 0
return float(-(P[used] * np.log(Q[used])).sum())
```

## Check it on the examples

For p = q = [0.5, 0.5] it is the entropy of `p`, which is `ln 2`, about 0.693. For p = [1, 0] and q = [0.8, 0.2] only the first term counts, and the answer is `-ln 0.8`, about 0.223. The more confident and correct `q` is, the smaller the loss.

## The two special rules

Where `p` is 0, the term is 0 even if `q` is 0 too, because `0 * log 0` is taken as 0. Restricting to `P > 0` handles that and avoids `log(0)`. If `q` is 0 where `p` is positive, you believed something impossible that happened, so the cost is infinite: return `float("inf")`.

## Validating

Both inputs must be non-empty, the same length, non-negative, and add to 1 within 1e-6. Otherwise raise `ValueError`.

## Why it is never below the entropy

Cross-entropy is smallest when `q` equals `p`, and then it is the entropy of `p`. Any other belief costs extra, and that extra is the KL divergence.

## Common mistakes

Taking `log(q)` over every entry and getting `nan` from `0 * -inf`. Using `log2` when natural logs are requested. Swapping `p` and `q`.
