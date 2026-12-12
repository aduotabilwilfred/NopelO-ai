Implement `normalise(v)`. It returns a vector pointing the same way as `v`, with length 1.

    normalise(v) = v / length(v)

## Example

    normalise([3, 4])   # [0.6, 0.8], because the length of [3, 4] is 5
    normalise([0, 2])   # [0.0, 1.0]

## Constraints

- `v` is a list or a 1-D NumPy array of numbers. Return a new 1-D NumPy array of floats.
- Do not change the input `v`. Callers keep using it after your function returns.
- A vector of all zeros has no direction. Raise `ValueError` for it.
- Do not use `np.linalg.norm`.
