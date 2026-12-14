Implement `serving_memory_gb(params_b, bytes_per_param, layers, kv_heads, head_dim, seq_len, batch, kv_bytes=2)`.

- `weights = params_b * 1e9 * bytes_per_param` bytes (`params_b` is billions of parameters).
- `kv = 2 * layers * kv_heads * head_dim * seq_len * batch * kv_bytes` bytes (the 2 is K and V).
- Return `(weights_gb, kv_gb)` with 1 GB = 1e9 bytes, as two floats.

    serving_memory_gb(7, 2, 32, 8, 128, 4096, 16)    # (14.0, 8.589934592)

## Constraints

- All sizes must be positive, except that `batch` and `seq_len` may be 0 (an empty cache). Raise `ValueError` for a negative or zero value elsewhere.
