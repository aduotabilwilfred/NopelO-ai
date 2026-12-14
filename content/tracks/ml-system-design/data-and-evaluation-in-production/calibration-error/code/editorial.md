## Approach: gap per bin, weighted by how many samples it holds

```
idx = np.minimum((p * bins).astype(int), bins - 1)
for b in range(bins):
    m = idx == b
    if m.any():
        total += m.mean() * abs(p[m].mean() - y[m].mean())
```

`m.mean()` is the share of samples in the bin, which is the weight.

## Check it on the example

Two bins. Bin 0: probabilities 0.1, 0.2 (mean 0.15), no positives: gap 0.15 with weight 2/5. Bin 1: mean 0.8, positive rate 2/3: gap 0.133 with weight 3/5. ECE = 0.06 + 0.08 = 0.14.

## Details that are tested

A probability of exactly 1.0 belongs in the last bin. Empty bins are skipped. Probabilities outside `[0, 1]`, labels other than 0 or 1, or mismatched lengths raise `ValueError`.

## Common mistakes

An index error on `p = 1.0`. Weighting every bin equally. Signed gaps that cancel out.
