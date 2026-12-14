Implement `ndcg_at_k(relevances, k)`.

`relevances[i]` is the relevance of the item the system placed at rank `i + 1`.

- `dcg = sum(rel[i] / log2(i + 2))` for the first `k` items.
- `ideal` is the same sum for the relevances sorted from best to worst over the **whole** list, first `k` items.
- Return `dcg / ideal`. If `ideal` is 0, return 0.0.

    ndcg_at_k([3, 2, 0, 1], 3)    # 0.8950...

## Constraints

- `relevances` is a non-empty 1-D array with no negative values, and `k >= 1`. Raise `ValueError` otherwise.
- If `k` is larger than the list, use the whole list.
