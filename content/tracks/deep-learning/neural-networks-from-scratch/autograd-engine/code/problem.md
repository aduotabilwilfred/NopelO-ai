Implement a class `Value` for scalar automatic differentiation. It stores `.data` (a float) and `.grad` (a float, starting at `0.0`).

Support these operations, each returning a new `Value` (a Python number on either side is allowed):

- `+`, `-`, `*`, `/`, unary `-`, and `** k` where `k` is a plain number
- `.relu()`, `.tanh()`, `.exp()`

`v.backward()` must fill in the `.grad` of **every** `Value` that `v` was computed from, with the gradient of `v` with respect to it, and set `v.grad = 1`.

    a = Value(2.0);  b = Value(-3.0)
    c = a * b + a
    c.backward()
    a.grad, b.grad    # -2.0, 2.0

## Constraints

- Gradients must **accumulate** (`+=`): a value used several times receives the sum of all contributions.
- The derivative of `relu` at exactly `0` is `0`.
- Do not use any library that differentiates for you.
