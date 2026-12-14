def serving_memory_gb(params_b, bytes_per_param, layers, kv_heads, head_dim, seq_len, batch, kv_bytes=2):
    positive = [params_b, bytes_per_param, layers, kv_heads, head_dim, kv_bytes]
    if any(v <= 0 for v in positive) or seq_len < 0 or batch < 0:
        raise ValueError("sizes must be positive")
    weights = params_b * 1e9 * bytes_per_param
    kv = 2.0 * layers * kv_heads * head_dim * seq_len * batch * bytes_per_param
    return weights / 1e9, kv / 1e9
