## Approach: one matrix product, then divide by the length of w

A hyperplane is the set of points where `w · x + b = 0`. For any point, `w · x + b` tells you how far it is from the plane, but scaled by the length of `w`. Divide by `||w||` to get a true distance, and keep the sign to know which side of the plane the point is on:

```
return (X @ w + b) / np.linalg.norm(w)
```

`X @ w` computes the dot product of every row of `X` with `w` at once, giving one number per point.

## Check it on the example

With w = [3, 4], b = -5, the length of w is 5. The origin gives (0 - 5) / 5 = -1, so it is one unit away on the negative side. The point [3, 4] gives (25 - 5) / 5 = 4.

## Edge cases

If `w` is the zero vector, there is no plane, and the division would produce `nan`. Raise `ValueError`. Also check that `X` is (N, d), `w` has length d, and that neither is empty.

## Why the sign is useful

A linear classifier such as a perceptron or a support vector machine predicts by the sign of this value. Its size is the margin: how confidently the point sits on its side.

## Common mistakes

Forgetting to divide by `||w||`, which gives a score that changes if you rescale `w`, not a distance. Adding `b` after dividing, instead of before.
