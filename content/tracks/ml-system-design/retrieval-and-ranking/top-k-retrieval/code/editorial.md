## Approach: a stable sort of the negated scores

Sorting `-scores` puts the largest first. A **stable** sort keeps equal scores in index order, which is exactly the tie rule.

```
order = np.argsort(-s, kind="stable")
return order[:k]
```

## Check it on the example

Scores 0.9 (item 1) and 0.9 (item 3) tie, so 1 comes before 3. Then 0.4 (item 2). Result: [1, 3, 2].

## Details that are tested

`k` above `n` returns everything; `k = 0` returns an empty array. NaN, negative `k` or non-1-D input raises `ValueError`.

## At scale

For millions of items, `np.argpartition` finds the top k in linear time and you sort only those k. The stable sort here keeps the tie rule simple.

## Common mistakes

Sorting ascending. Reversing an ascending sort, which sends ties to the higher index. Returning scores instead of indices.
