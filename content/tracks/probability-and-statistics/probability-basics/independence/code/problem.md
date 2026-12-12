Implement `is_independent(joint, tol=1e-9)`, which decides whether two variables are independent from their joint probability table.

`joint[i, j]` is `P(A = i and B = j)`. The variables are independent when every entry equals the product of its row total and column total.

    is_independent([[0.12, 0.18], [0.28, 0.42]])   # True
    is_independent([[0.4, 0.1], [0.1, 0.4]])       # False

Compare `joint` with `np.outer(row_totals, column_totals)`, allowing an absolute difference of up to `tol` per entry.

## Constraints

- `joint` must be a 2-D table of non-negative numbers that add up to 1 (within `1e-6`). Otherwise raise `ValueError`.
- Return a plain `bool`.
