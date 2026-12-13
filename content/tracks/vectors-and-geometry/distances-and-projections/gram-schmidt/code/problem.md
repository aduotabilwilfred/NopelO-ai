Implement `gram_schmidt(V, tol=1e-10)`. The rows of `V` are vectors. Return `Q` of the same shape whose rows are orthonormal and where the first `i + 1` rows of `Q` span the same space as the first `i + 1` rows of `V`.

For each row in order: subtract its projection onto every earlier row of `Q`, then divide by the length of what is left.

    gram_schmidt(np.array([[3., 0.], [1., 2.]]))    # [[1., 0.], [0., 1.]]

## Constraints

- Raise `ValueError` if `V` is not a 2-D array with at least one row, or if some row is linearly dependent on the earlier ones (its remainder has length below `tol`).
- Each row `q_i` must have a positive dot product with `v_i`. Do not change the input.
