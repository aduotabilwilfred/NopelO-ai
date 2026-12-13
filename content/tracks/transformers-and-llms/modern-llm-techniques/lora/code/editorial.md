## Approach: leave the big matrix alone and learn a small correction

Fine-tuning a huge weight matrix `W` means storing a full copy of the updates. LoRA freezes `W` and learns the change as the product of two thin matrices, `A` of shape `(d_in, r)` and `B` of shape `(r, d_out)`, with a small rank `r`:

```
return x @ W + (alpha / r) * ((x @ A) @ B)
```

The scale `alpha / r` keeps the size of the update steady when you change the rank.

## Parameter counts

```
full = d_in * d_out
lora = r * (d_in + d_out)
```

For a 1000 by 1000 matrix with rank 8, the full matrix has 1,000,000 parameters, and LoRA trains only `8 * 2000 = 16,000`, 1.6 percent of them.

## Start as the original

`B` is initialised to zeros, so at the start `(x @ A) @ B` is 0 and the output equals `x @ W` exactly. Training then gradually moves away from the pretrained behaviour.

## Order of multiplication

Compute `(x @ A) @ B`, not `x @ (A @ B)`. The first goes through a narrow `r`-wide bottleneck, which is cheaper, and it is the whole point of the method.

## Details that are tested

`x` is `(n, d_in)`, `W` is `(d_in, d_out)`, `A` is `(d_in, r)` and `B` is `(r, d_out)`, with `r` read from `A`. Raise `ValueError` for shapes that do not fit, or any size below 1 in `lora_param_counts`. Do not change the inputs.

## Common mistakes

Scaling by `alpha` alone instead of `alpha / r`. Counting `r * d_in * d_out`. Building the full `A @ B` product.
