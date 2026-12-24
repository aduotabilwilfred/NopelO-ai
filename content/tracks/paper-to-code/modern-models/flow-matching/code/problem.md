Two functions.

`flow_matching_pair(x0, x1, t, sigma_min=0.0)` returns `(x_t, target)` for noise `x0` and data `x1` of shape (N, ...) and times `t` of shape (N,):

    x_t    = (1 - (1 - sigma_min) * t) * x0 + t * x1
    target = x1 - (1 - sigma_min) * x0

`euler_sample(velocity, x0, steps)` generates samples by following `velocity(x, t)` from t = 0 to t = 1 in `steps` equal Euler steps. `velocity` receives the current points and a 1-D array with one time for each example. Evaluate it at the start of each step.

## Constraints

- Each example uses its own t, for inputs with any number of dimensions.
- Do not change `x0` in place.
- `steps` below 1 raises `ValueError`.
