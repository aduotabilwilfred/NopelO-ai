Implement causal linear attention twice: for a whole sequence, and one token at a time.

With phi(x) = elu(x) + 1 (x + 1 for x > 0, exp(x) otherwise):

    out_i = phi(q_i) . S_i / (phi(q_i) . Z_i)
    S_i   = sum over j <= i of outer(phi(k_j), v_j)
    Z_i   = sum over j <= i of phi(k_j)

- `linear_attention(Q, K, V)`: Q and K have shape (T, d), V has shape (T, m). Returns (T, m).
- `linear_attention_step(q, k, v, state)`: vectors for one new token. `state` is `None` for the first token, then whatever you returned last time. Returns `(out, state)`.

## Constraints

- Feeding a sequence through the step function gives the same outputs as `linear_attention`.
- The state must not grow with the number of tokens.
