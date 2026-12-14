## Approach: two separate bills

Weights are `params * bytes`. The KV cache is paid per token, per sequence in the batch.

```
weights = params_b * 1e9 * bytes_per_param
kv = 2 * layers * kv_heads * head_dim * seq_len * batch * kv_bytes
return weights / 1e9, kv / 1e9
```

## Check it on the example

Weights: 7e9 x 2 = 14 GB. Per token: 2 x 32 x 8 x 128 x 2 = 131,072 bytes. For 4096 tokens and a batch of 16: 131,072 x 4096 x 16 = 8.59 GB.

## Details that are tested

The cache precision can differ from the weight precision. An empty cache (`seq_len` or `batch` of 0) is allowed and costs nothing. Invalid sizes raise `ValueError`.

## Common mistakes

Forgetting the factor 2 for K and V. Using attention heads instead of KV heads. Leaving out the batch. Dividing by 2**30 and calling it GB.
