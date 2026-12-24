## Two matrix products and a softmax

```
dv = att.transpose(0, 1, 3, 2) @ dz
datt = dz @ v.transpose(0, 1, 3, 2)
dscores = att * (datt - (datt * att).sum(axis=-1, keepdims=True)) / np.sqrt(hd)
dq = dscores @ k
dk = dscores.transpose(0, 1, 3, 2) @ q
```

`dz` is the gradient before `proj`, split into heads. The scores are `q @ kᵀ`, so `dq` meets `k`, and `dk` meets the transposed score gradient.

## Softmax

The full Jacobian of softmax is `diag(p) − p pᵀ`. Multiplying it by a vector gives `p * (dp − Σ dp · p)`, with no matrix to build.

## Finding a mistake

Check the gradients in the order you computed them: `dproj` first, then the value columns of `dqkv`, then the query and key columns, then `dx`. The first one that disagrees with finite differences tells you which line is wrong. The hidden tests are in that order.
