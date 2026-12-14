## Approach: discounted gain divided by the best possible

Each rank has a discount `1 / log2(rank + 1)`. DCG weights the relevances by those discounts. The ideal DCG does the same for the best possible ordering of the whole list.

```
m = min(k, len(rel))
discounts = 1 / np.log2(np.arange(2, m + 2))
dcg = (rel[:m] * discounts).sum()
ideal = (np.sort(rel)[::-1][:m] * discounts).sum()
return dcg / ideal if ideal > 0 else 0.0
```

## Check it on the example

Relevances [3, 2, 0, 1], k = 3. DCG = 3 + 2 x 0.631 = 4.262. Ideal ordering [3, 2, 1]: 3 + 1.262 + 0.5 = 4.762. NDCG = 0.895.

## Details that are tested

The ideal sorts the whole list, so a relevant item outside the top k still counts against you. A list with no relevant items returns 0.0. `k` above the list length uses all items.

## Common mistakes

Sorting only `rel[:k]` for the ideal. Starting ranks at 0, which divides by `log2(1) = 0`. Returning nan when the ideal is 0.
