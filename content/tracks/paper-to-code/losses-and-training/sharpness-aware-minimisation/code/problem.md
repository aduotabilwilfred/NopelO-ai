Implement one step for a model whose weights are a dictionary of arrays.

    sam_step(params, grad_fn, lr, rho)

`grad_fn(params)` returns a dictionary of gradients with the same keys. Compute

    eps   = rho * g / ||g||        with g = grad_fn(params)
    w_new = w - lr * grad_fn(w + eps)

where ||g|| is the L2 norm over all arrays together. Return the new dictionary.

## Constraints

- Call `grad_fn` exactly twice.
- If the first gradient is all zeros, use eps = 0.
- Do not change `params` or its arrays.
