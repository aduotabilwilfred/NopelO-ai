Implement `funnel_cost_ms(n_candidates, keeps, ms_per_item)`.

Stage `i` scores the `n` items still alive at `ms_per_item[i]` each, then keeps the top `keeps[i]`, so `n` becomes `min(n, keeps[i])`.

Return `(total_ms, n_final)`: the sum of `n x ms_per_item[i]` over the stages as a float, and the number of items left at the end as an int.

    funnel_cost_ms(10000, [500, 50, 10], [0.001, 0.02, 0.5])    # (45.0, 10)

## Constraints

- `keeps` and `ms_per_item` must have the same non-zero length. `n_candidates >= 0`. Every keep must be at least 1 and every cost at least 0. Raise `ValueError` otherwise.
