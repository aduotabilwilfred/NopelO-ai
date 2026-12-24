Use the functions you already have.

- `block_forward(x, params, i, heads)` runs block `i` on `x` of shape (B, T, d) and returns `(out, cache)`:
  - `x = x + attention(ln1(x))`
  - `x = x + mlp(ln2(x))`
- `gpt_forward(params, cfg, idx)` takes ids of shape (B, T) and returns `(logits, cache)`: embed, run `cfg["layers"]` blocks, apply the final layer norm (`ln_f.g`, `ln_f.b`), multiply by `head`. Logits have shape (B, T, vocab).

Weight names are the ones from step 3.

## Constraints

- Do not change `params`.
- It must work for any T up to the block size.
