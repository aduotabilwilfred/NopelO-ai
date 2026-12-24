## Accept, or replace and stop

`rng.random() * q < p` accepts with probability min(1, p / q) and never divides by zero.

```
rest = np.maximum(0, p[t] - q[t])
rng.choice(V, p=rest / rest.sum())
```

## Why the distribution is exactly p

Token x comes out of an accepted draft with probability q(x) · min(1, p(x)/q(x)) = min(p(x), q(x)). It comes out as a replacement with probability max(0, p(x) − q(x)), because the chance of a rejection equals the sum that normalises p′. The two add up to p(x).

## What a good draft buys

The chance of accepting a token is Σ min(p, q): the overlap of the two distributions.
