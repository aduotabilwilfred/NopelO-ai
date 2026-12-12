Implement `l2_norm(v)`, the length of a vector.

For a vector v with n entries:

    l2_norm(v) = sqrt(v[0]**2 + v[1]**2 + ... + v[n-1]**2)

Return a single number, not an array.

## Example

    l2_norm([3, 4])    # sqrt(9 + 16) = 5
    l2_norm([1, 1])    # sqrt(2), about 1.41421

## Constraints

- `v` is a list or a 1-D NumPy array of numbers. An empty vector has length 0.
- If `v` is not 1-D, raise `ValueError`.
- Do not use `np.linalg.norm`.
- The answer must stay finite for very large entries. `l2_norm([3e200, 4e200])` is `5e200`,
  but squaring `3e200` overflows. Think about how to avoid that.
