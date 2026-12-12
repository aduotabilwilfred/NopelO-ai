Implement `iou(a, b)`. `a` has shape `(N, 4)` and `b` has shape `(M, 4)`; each row is a box `[x1, y1, x2, y2]` with `x2 >= x1` and `y2 >= y1`. Return the `(N, M)` table of intersection-over-union values.

If the union area of a pair is `0`, its IoU is `0`.

    iou(np.array([[0, 0, 2, 2]]), np.array([[1, 1, 3, 3]]))    # [[0.142857]]

## Constraints

- Raise `ValueError` if either input does not have shape `(n, 4)`, or if a box has `x2 < x1` or `y2 < y1`.
- Boxes that are apart, or only touch, give `0`. The result must be finite and lie in `[0, 1]`.
