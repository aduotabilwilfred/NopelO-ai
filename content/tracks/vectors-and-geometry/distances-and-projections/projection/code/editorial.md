## Approach: how much of a points along b

The projection of `a` onto `b` is a copy of `b`, stretched by a single number. That number is how much of `a` lies along `b`:

```
scale = (a . b) / (b . b)
projection = scale * b
```

Check it on the example. For a = [3, 4] and b = [2, 0], a . b is 6 and b . b is 4, so the scale is 1.5 and the projection is [3, 0]. The 4 in a points sideways from b, so it drops out.

## Why divide by b . b

`b . b` is the squared length of `b`. Dividing by it means the answer does not depend on how long `b` is: projecting onto [2, 0] and onto [10, 0] gives the same result, because only the direction matters.

## Edge cases

The zero vector has `b . b = 0`, so the division is undefined. Raise `ValueError` before dividing. Also check that both inputs are non-empty 1-D arrays of the same length.

## Common mistakes

Returning only the scale instead of `scale * b`. Changing the inputs in place, for example with `b *= scale`. Building the result from `a` instead of `b`, which gives a vector pointing the wrong way.
