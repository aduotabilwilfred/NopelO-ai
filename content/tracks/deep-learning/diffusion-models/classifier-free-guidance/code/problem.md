Implement `guided_noise(eps_uncond, eps_cond, w)`: `eps_uncond + w * (eps_cond - eps_uncond)`.

The two arrays have the same shape (any shape); `w` is a number.

    guided_noise(np.array([1.0]), np.array([3.0]), 4.0)    # [9.0]

## Constraints

- Raise `ValueError` if the arrays are empty or differ in shape, or if `w` is negative or not finite.
- Return an array of the same shape. Do not change the inputs.
