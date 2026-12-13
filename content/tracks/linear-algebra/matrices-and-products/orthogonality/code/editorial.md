## Approach: multiply Q-transpose by Q and compare with the identity

A matrix is orthogonal when its columns are unit length and at right angles to each other. In matrix form that is `Q.T @ Q = I`.

```
return bool(np.all(np.abs(Q.T @ Q - np.eye(n)) <= tol))
```

## Check it on the examples

[[0, -1], [1, 0]] is a quarter turn: both columns have length 1 and their dot product is 0, so `Q.T @ Q` is the identity. [[2, 0], [0, 2]] gives 4 times the identity, because its columns have length 2, so it is not orthogonal.

## Why a tolerance

A rotation built from sines and cosines is only almost exact in floating point, so the product might hold 0.9999999999999999 on the diagonal. Comparing with `==` would reject a perfectly good rotation. Accept anything within `tol` of the identity.

## Edge cases

A matrix that is not square is never orthogonal, so return `False` rather than raising. Return a plain Python `bool`.

## Why it matters

Orthogonal matrices rotate and reflect without stretching, so they preserve lengths and angles. That is why they are numerically friendly and show up in decompositions and in initialising neural network weights.

## Common mistakes

Checking `Q @ Q` instead of `Q.T @ Q`. Using `np.allclose` without understanding its default tolerance, or comparing against exact zeros.
