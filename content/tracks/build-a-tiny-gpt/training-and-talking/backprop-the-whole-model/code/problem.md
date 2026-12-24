Two functions finish the backward pass.

- `block_backward(dout, cache, i)` returns `(dx, grads)`, where `grads` holds the ten arrays of block `i` under their full names (`h{i}.qkv`, `h{i}.fc1.b` and so on) and `cache` comes from your `block_forward`.
- `loss_and_grads(params, cfg, x, y)` runs `gpt_forward` and `cross_entropy` on ids `x` and targets `y`, both (B, T), and returns `(loss, grads)`. `grads` has exactly the same keys and shapes as `params`.

## Constraints

- `grads["pos"]` has the shape of `params["pos"]`, with zeros for positions past T.
- Tokens that appear more than once collect all their gradients.
- Do not change `params`.
