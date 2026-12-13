## Approach: send each token to a few experts and blend their answers

A mixture-of-experts layer has several small networks (experts). For each token, a router scores them, the top `k` are chosen, and their outputs are blended using the router's weights. Only `k` experts do work for a given token.

First get the sparse gate weights: keep the `k` largest logits per token, softmax over those, and put zeros elsewhere.

```
idx = np.argsort(-logits, axis=1, kind="stable")[:, :k]
top = np.take_along_axis(logits, idx, axis=1)
weights = softmax(top)
```

Then compute every expert's output and blend:

```
expert_out = np.einsum("nd,edh->neh", X, W)      # (N, E, h)
return np.einsum("ne,neh->nh", gate, expert_out)
```

## Check it on the example

One token [1, 0], two experts that map it to 2 and 4, equal logits, and `k = 2`. The gate gives each expert weight 0.5, so the output is `0.5 * 2 + 0.5 * 4 = 3`.

## Where the zeros matter

Experts that were not selected have a gate of 0, so they add nothing even though this simple version computes them. A real system skips them, which is the whole point.

## Details that are tested

Ties go to the lower expert index (a stable sort). Raise `ValueError` unless `X` is `(N, d)`, `gate_logits` is `(N, E)`, `expert_weights` is `(E, d, h)`, and `k` is an integer from 1 to `E`.

## Common mistakes

Taking the softmax over all experts before choosing the top ones. Using an unstable sort. Mixing up the `einsum` axes.
