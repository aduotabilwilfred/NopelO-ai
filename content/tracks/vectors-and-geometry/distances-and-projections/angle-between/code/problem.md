Implement `angle_between(a, b)`: the angle between two 1-D vectors in radians, in `[0, pi]`, as a Python float.

    angle_between(np.array([1., 0.]), np.array([0., 1.]))    # 1.5707963...

## Constraints

- Raise `ValueError` if the vectors are not non-empty 1-D arrays of the same length, or if either one is the zero vector.
- The result must never be `nan`, even for a vector and itself.
