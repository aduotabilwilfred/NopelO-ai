Implement `dot(a, b)`, the dot product of two vectors.

For vectors a and b with n entries each:

    dot(a, b) = a[0]*b[0] + a[1]*b[1] + ... + a[n-1]*b[n-1]

Return a single number, not an array.

## Example

    dot([1, 2], [3, 4])   # 1*3 + 2*4 = 11
    dot([1, -1], [1, 1])  # 1 - 1 = 0, so the vectors are at right angles

## Constraints

- `a` and `b` are lists or 1-D NumPy arrays of numbers.
- If they have different lengths, raise `ValueError`.
- Do not use `np.dot` or the `@` operator. Use element-wise multiplication and a sum.
