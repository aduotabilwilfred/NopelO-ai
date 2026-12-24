Write `attention_backward(dout, cache)`, where `dout` has shape (B, T, d) and `cache` comes from your own `attention_forward`. Return `(dx, dqkv, dproj)`.

A good order:

1. `proj`: a linear layer.
2. Split the gradient into heads.
3. `att @ v`: gives the gradients of `v` and `att`.
4. Softmax: `att * (datt - sum(datt * att))` along each row, then divide by sqrt(head_dim).
5. `q @ kᵀ`: gives the gradients of `q` and `k`.
6. Join the heads, put q, k, v side by side again, and go back through `qkv`.

Go back and add to the cache in `attention_forward` if you need more.

## Constraints

- `dx` is (B, T, d), `dqkv` is (d, 3d) and `dproj` is (d, d).
- Weight gradients are summed over batch and time.
