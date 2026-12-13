## Approach: how much of b lies along a

The projection of `b` onto `a` is a stretched copy of `a`. The stretch factor says how much of `b` points the same way:

```
k = (a . b) / (a . a)
return k * a
```

For b = [2, 3] and a = [4, 0]: `a . b` is 8 and `a . a` is 16, so k is 0.5 and the projection is [2, 0]. The 3 in `b` points sideways from `a`, so it drops out.

## Why divide by a . a

`a . a` is the squared length of `a`. Dividing by it makes the answer depend only on the direction of `a`, so projecting onto [4, 0] and onto [1, 0] gives the same point.

## Edge cases

Projecting onto the zero vector divides by zero, so raise `ValueError` before dividing. Check that both are 1-D and have equal length.

## Where this goes next

The leftover `b - project(b, a)` is at right angles to `a`. Repeating this idea over several vectors is exactly Gram-Schmidt, and projecting onto a space is how least-squares fits are found.

## Common mistakes

Projecting `a` onto `b` by mixing up the argument order. Returning the number `k` instead of the vector `k * a`.
