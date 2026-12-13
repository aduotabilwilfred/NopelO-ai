## Approach: solve the Bellman equation as a linear system

For a fixed policy, a state's value is its expected reward plus the discounted average value of where you go next: `V = R + gamma * P @ V`. Moving the unknown to one side gives a linear system, and you can solve it directly instead of iterating:

```
(I - gamma * P) V = R
V = np.linalg.solve(np.eye(S) - gamma * P, R)
```

## Check it on the example

Both states lead to state 1, with rewards 0 and 1 and `gamma = 0.5`. State 1 satisfies `V1 = 1 + 0.5 * V1`, so `V1 = 2`. State 0 satisfies `V0 = 0 + 0.5 * V1 = 1`. The answer is [1, 2].

## Why solve and not invert

`np.linalg.solve` is faster and more accurate than building `inv(I - gamma * P)` and multiplying. For `gamma < 1` the matrix is always solvable, because the discounting stops values from growing without bound.

## Details that are tested

`P` must be square, `R` must have one entry per state, and `gamma` must be in [0, 1). Every row of `P` must be a probability distribution: no negative entries and a sum of 1. Raise `ValueError` otherwise. Do not change the inputs.

## Common mistakes

Forgetting the identity. Allowing `gamma = 1`, which can make the matrix singular. Putting `R` on the wrong side of the equation.
