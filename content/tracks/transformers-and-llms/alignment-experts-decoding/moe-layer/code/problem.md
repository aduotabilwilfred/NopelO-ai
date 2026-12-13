Implement `moe_forward(X, gate_logits, expert_weights, k)`.

- `X` has shape `(N, d)`: one token per row.
- `gate_logits` has shape `(N, E)`: the router scores.
- `expert_weights` has shape `(E, d, h)`: expert `e` is the linear map `x -> x @ expert_weights[e]`.

For every token, compute the top-`k` gate weights (keep the `k` largest logits, lower index first on ties, softmax over those `k`), and return the weighted sum of the experts' outputs: an `(N, h)` array.

    # two experts, k = 2, equal logits -> the plain average of both experts
    X = np.array([[1., 0.]]); W = np.array([[[2.], [0.]], [[4.], [0.]]])
    moe_forward(X, np.zeros((1, 2)), W, 2)    # [[3.]]

## Constraints

- Raise `ValueError` if the shapes do not fit together, or if `k` is not an integer in `[1, E]`.
- Do not change the inputs.
