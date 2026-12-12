Implement `cosine_similarity(a, b)`, the cosine of the angle between two vectors.

    cosine_similarity(a, b) = dot(a, b) / (length(a) * length(b))

Search engines and recommenders use this to compare embeddings: two texts about the same
topic point the same way even if one is longer.

## Example

    cosine_similarity([1, 0], [1, 0])    # 1.0, same direction
    cosine_similarity([1, 0], [0, 1])    # 0.0, right angles
    cosine_similarity([1, 2], [-1, -2])  # -1.0, opposite directions

## Constraints

- `a` and `b` are lists or 1-D NumPy arrays of numbers. Return a single number.
- If they have different lengths, or either has length zero, raise `ValueError`.
- The result of this formula is always between -1 and 1, but rounding can push a computed value
  a tiny bit outside that range (for example 1.0000000000000002). Your answer must stay inside [-1, 1].
- Do not use `np.linalg.norm` or `np.dot`.
