## Approach: arccos of the cosine

The dot product divided by both lengths is the cosine of the angle between two vectors. Take `arccos` to get the angle in radians:

```
cos = (a @ b) / (na * nb)
angle = np.arccos(cos)
```

For [1, 0] and [0, 1] the cosine is 0 and the angle is pi / 2, which is 1.5707963.

## Why the clip matters

`arccos` is only defined for inputs from -1 to 1. Floating point can push the cosine of a vector with itself to 1.0000000000000002, and `arccos` of that is `nan`. The problem says the result must never be `nan`, so clamp first:

```
np.arccos(np.clip(cos, -1.0, 1.0))
```

This does not hide a real error. The rounding is far smaller than anything the angle can resolve.

## Edge cases

A zero vector has no direction, so the angle with it is undefined: raise `ValueError`. Check shapes before any arithmetic, and return a Python `float`, not a NumPy scalar.

## Common mistakes

Skipping the clip and getting `nan` on identical or exactly opposite vectors. Returning degrees instead of radians. Computing the angle from the dot product alone, without dividing by the lengths.
