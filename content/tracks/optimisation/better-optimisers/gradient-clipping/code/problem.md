Implement `clip_by_norm(g, max_norm)`. If the gradient's overall length is above `max_norm`, scale the whole gradient down so its length equals `max_norm`. Otherwise return it unchanged.

    clip_by_norm([3, 4], 1.0)   # [0.6, 0.8]
    clip_by_norm([3, 4], 10.0)  # [3.0, 4.0]

## Constraints

- `g` is a NumPy array of any shape, or a list. Use the norm of *all* its entries together (the square root of the sum of all squares).
- A zero gradient stays zero, with no `nan`.
- Raise `ValueError` if `max_norm` is not positive.
- Return a new float array of the same shape. Do not change the array that was passed in.
