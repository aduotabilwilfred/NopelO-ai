Implement `softmax(x, temperature=1.0, axis=-1)`. Divide the scores by `temperature`, exponentiate and normalise along `axis` so that each slice adds up to 1.

    softmax([1, 2, 3])        # [0.0900, 0.2447, 0.6652]
    softmax([0, 0])           # [0.5, 0.5]

It must not overflow for large scores, and entries equal to `-inf` must come out as exactly 0.

## Constraints

- `x` is a list or NumPy array of any shape. The result has the same shape.
- Raise `ValueError` if `temperature` is not positive.
- Do not change the array that was passed in.
