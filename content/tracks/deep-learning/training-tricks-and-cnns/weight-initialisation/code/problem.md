Implement `init_weights(fan_in, fan_out, scheme, z)`. `z` is an array of standard-normal numbers with shape `(fan_in, fan_out)` (so the result does not depend on a random seed). Return `z * std`, where `std` depends on `scheme`:

- `"he"`: `sqrt(2 / fan_in)`
- `"xavier"`: `sqrt(2 / (fan_in + fan_out))`
- `"lecun"`: `sqrt(1 / fan_in)`

    init_weights(8, 1, "he", np.array([[2.]] * 8))    # every entry is 1.0

## Constraints

- Raise `ValueError` for an unknown scheme, for `fan_in` or `fan_out` below 1, or when `z` does not have shape `(fan_in, fan_out)`.
- Return a new array. Do not change `z`.
