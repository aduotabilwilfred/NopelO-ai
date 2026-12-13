## Approach: reshape the odds, trim the tail, then draw

To generate text, the model's scores are turned into probabilities and one token is drawn. Three dials shape the result.

1. Temperature divides the logits before the softmax: low is cautious, high is adventurous.
2. Top-k keeps only the `k` most likely tokens.
3. Top-p (nucleus) keeps the smallest set of top tokens whose probabilities add up to `top_p`.

```
p = softmax(logits / temperature)
order = np.argsort(-p, kind="stable")
limit = len(p) if top_k == 0 else min(top_k, len(p))
keep, total = [], 0.0
for idx in order[:limit]:
    keep.append(idx)
    total += p[idx]
    if total >= top_p:
        break
```

The loop stops after the token that makes the running total reach `top_p`, and it always keeps at least one token.

## Renormalise and draw

Zero out every other probability, divide by what is left so the rest sum to 1, then draw with a generator that has a fixed seed:

```
q = np.zeros_like(p); q[keep] = p[keep]; q = q / q.sum()
return int(np.random.default_rng(seed).choice(len(q), p=q))
```

## Check it on the example

For probabilities [0.5, 0.3, 0.15, 0.05] with `top_k = 1`, only token 0 survives, so it is returned whatever the seed.

## Details that are tested

The stable sort sends ties to the lower id. Raise `ValueError` for a non-1-D or empty `logits`, `temperature <= 0`, `top_k < 0`, or `top_p` outside (0, 1]. Return a plain `int`.

## Common mistakes

Stopping before the token that reaches `top_p`. Forgetting to renormalise. Using the global random state.
