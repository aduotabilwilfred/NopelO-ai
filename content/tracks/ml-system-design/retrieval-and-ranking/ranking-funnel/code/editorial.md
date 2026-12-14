## Approach: charge each stage for its survivors

Keep a running count `n` of items alive. A stage costs `n x cost`, then `n` shrinks to the keep size (never growing).

```
for keep, cost in zip(keeps, ms_per_item):
    total += n * cost
    n = min(n, keep)
return total, n
```

## Check it on the example

Stage 1: 10,000 x 0.001 = 10 ms, keep 500. Stage 2: 500 x 0.02 = 10 ms, keep 50. Stage 3: 50 x 0.5 = 25 ms, keep 10. Total 45 ms. Scoring all 10,000 with the stage 3 model would take 5,000 ms.

## Details that are tested

`min(n, keep)` matters when a stage keeps more than it received. Empty stage lists, mismatched lengths and keeps below 1 raise `ValueError`.

## Common mistakes

Charging every stage for the original `n_candidates`. Updating `n` before adding the cost. Setting `n = keep` without the `min`.
