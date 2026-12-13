## Approach: remove what is already covered, then scale to length 1

Go through the rows in order. For each row, subtract its shadow on every earlier row of `Q`. What is left points in a new direction that the earlier rows do not cover. Divide it by its length and store it:

```
v = V[i].copy()
for j in range(i):
    v = v - (v @ Q[j]) * Q[j]
Q[i] = v / np.linalg.norm(v)
```

Because each earlier `Q[j]` already has length 1, its projection is just `(v @ Q[j]) * Q[j]`, with no division needed.

## Check it on the example

For rows [3, 0] and [1, 2]: the first row has length 3, so Q[0] = [1, 0]. For the second, [1, 2] minus (1) times [1, 0] leaves [0, 2], which scales to [0, 1].

## Linearly dependent rows

If a row lies in the span of the earlier ones, subtracting its shadows leaves almost nothing, and dividing by that tiny length would blow up. Compare the length with `tol` and raise `ValueError` when it is smaller.

## Details that are tested

Copy the row before subtracting, so the input is never changed. Each `q_i` has a positive dot product with `v_i` because the leftover keeps the sign of what remained of `v_i`. The first `i + 1` rows of `Q` span the same space as the first `i + 1` rows of `V`, which is why the order matters.

## Common mistakes

Subtracting projections onto the original rows of `V` instead of the already-orthonormal rows of `Q`. Projecting the original `V[i]` repeatedly instead of the running remainder `v`, which loses orthogonality.
