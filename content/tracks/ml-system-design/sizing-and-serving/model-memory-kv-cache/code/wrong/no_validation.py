def serving_memory_gb(params_b, bytes_per_param, layers, kv_heads, head_dim, seq_len, batch, kv_bytes=2):
    positive = [params_b, bytes_per_param, layers, kv_heads, head_dim, kv_bytes]
    weights = params_b * 1e9 * bytes_per_param
    kv = 2.0 * layers * kv_heads * head_dim * seq_len * batch * kv_bytes
    return weights / 1e9, kv / 1e9
