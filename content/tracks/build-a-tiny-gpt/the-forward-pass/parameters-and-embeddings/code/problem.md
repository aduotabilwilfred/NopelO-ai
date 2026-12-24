`cfg` is a dictionary with `vocab` (V), `block` (T), `dim` (d), `heads` and `layers` (L).

`init_params(cfg, rng)` returns a dictionary with exactly these arrays. "normal" means `rng.normal(0, 0.02, size=...)`.

- `tok` (V, d) and `pos` (T, d): normal
- for each layer i from 0 to L - 1:
  - `h{i}.ln1.g`, `h{i}.ln2.g` (d,): ones, and `h{i}.ln1.b`, `h{i}.ln2.b` (d,): zeros
  - `h{i}.qkv` (d, 3d): normal
  - `h{i}.proj` (d, d): normal, then multiplied by 1 / sqrt(2L)
  - `h{i}.fc1` (d, 4d): normal, and `h{i}.fc1.b` (4d,): zeros
  - `h{i}.fc2` (4d, d): normal, then multiplied by 1 / sqrt(2L), and `h{i}.fc2.b` (d,): zeros
- `ln_f.g` (d,): ones, `ln_f.b` (d,): zeros, and `head` (d, V): normal

`embed(params, idx)` takes ids of shape (B, T') and returns `tok` rows plus the first T' `pos` rows, shape (B, T', d).

## Constraints

- `init_params` raises `ValueError` if `dim` is not divisible by `heads`.
- `embed` raises `ValueError` if T' is longer than the block size.
