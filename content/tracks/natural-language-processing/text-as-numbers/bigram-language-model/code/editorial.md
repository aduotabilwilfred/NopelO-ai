## Approach: count what follows what, then smooth

A bigram model predicts the next word from the current one alone. Count how often each word `b` follows each word `a`, then turn each row of counts into probabilities. Add a small `alpha` to every count first (add-alpha smoothing) so pairs never seen are still possible:

```
counts[a, b] += 1                    # for each neighbouring pair
P[a] = (counts[a] + alpha) / (counts[a].sum() + alpha * V)
```

The denominator includes `alpha * V` because you added `alpha` to each of the `V` slots, so the row still sums to 1.

## Check it on the example

The ids 0, 1, 0, 1, 1 have the pairs (0,1), (1,0), (0,1), (1,1). Word 0 is followed by 1 twice, and word 1 by 0 once and by 1 once. With `alpha = 1` and `V = 2`: row 0 is `[1, 3] / 4 = [0.25, 0.75]`, and row 1 is `[2, 2] / 4 = [0.5, 0.5]`.

## A word that never appears first

With `alpha = 0` a row with no counts would divide by zero. The problem asks for the uniform distribution `1 / V` in that case.

## Details that are tested

`tokens` must be a 1-D integer array with ids in `[0, V)`, `V` at least 1 and `alpha` not negative. Every row sums to 1. Do not change the input.

## Common mistakes

Counting the pair across the end of the list. Forgetting `alpha * V` in the denominator. Not handling the empty-row case.
