## Approach: keep a velocity that remembers past gradients

Plain gradient descent steps by the current gradient only. Momentum keeps a velocity: a running total of past gradients, fading by a factor `beta` each step. The step follows the velocity, so consistent directions build up speed and zig-zags cancel out.

```
v = beta * v + grad(x)
x = x - lr * v
```

## Check it on the example

For f(x) = x², the gradient is 2x. Start at x = 1 with lr = 0.1 and beta = 0.5. Step 1: v = 2, x = 0.8. Step 2: v = 0.5 * 2 + 1.6 = 2.6, x = 0.8 - 0.26 = 0.54.

## beta = 0 is plain descent

With `beta = 0` the velocity is just the current gradient, so the update is exactly gradient descent. A larger `beta`, such as 0.9, remembers roughly the last ten gradients.

## Details that are tested

Start the velocity at zero. Update the velocity before moving `x`, using the gradient at the current `x`. Return a plain `float` for a scalar start and an array otherwise. `beta` must be in [0, 1), and `steps` must not be negative. Make a copy of `x0` so the caller's array is untouched.

## Common mistakes

Moving `x` before updating the velocity. Applying `lr` inside the velocity, which changes how it accumulates. Letting `beta` reach 1, where the velocity never fades.
