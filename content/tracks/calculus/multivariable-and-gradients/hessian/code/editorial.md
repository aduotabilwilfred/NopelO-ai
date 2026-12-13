## Approach: second derivatives for every pair of coordinates

The Hessian is the matrix of second derivatives. Entry `H[i, j]` says how the slope along coordinate `i` changes as you move along coordinate `j`. The same formula covers every entry, including the diagonal:

```
H[i, j] = (f(x + e_i + e_j) - f(x + e_i - e_j)
           - f(x - e_i + e_j) + f(x - e_i - e_j)) / (4 * h * h)
```

Here `e_i` is the vector that is `h` in coordinate `i` and zero elsewhere. This looks at four points around `x` in the `i`-`j` plane.

## Check it on the example

For f = x² + 3xy + 2y², the exact Hessian is [[2, 3], [3, 4]]: the second derivative in x is 2, in y is 4, and the mixed derivative is 3. The numerical answer should match to a few decimals.

## Symmetry

The mixed derivatives `H[i, j]` and `H[j, i]` are equal for smooth functions, and the formula is symmetric, so the matrix comes out symmetric.

## Step size

You divide by `4 * h * h`, so rounding error grows as `h` shrinks. The default of 1e-3 is larger than for first derivatives for that reason.

## What it is for

At a point where the gradient is zero, the Hessian says whether it is a minimum (curving up in every direction), a maximum, or a saddle. Second-order optimisers use it to take better steps.

## Common mistakes

Forgetting the factor 4. Getting a minus sign wrong in the four terms. Building `e_j` from the wrong coordinate.
