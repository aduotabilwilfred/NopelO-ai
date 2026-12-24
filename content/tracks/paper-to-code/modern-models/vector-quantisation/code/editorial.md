## Reading the stop-gradients

- ‖sg[zₑ] − e‖² only moves e: its gradient is 2(e − zₑ).
- β‖zₑ − sg[e]‖² only moves zₑ: its gradient is 2β(zₑ − e).
- L_rec(z_q) would move e, but the straight-through rule sends its gradient to zₑ instead.

```
d_ze = d_zq + beta * 2 * (z_e - z_q) / n
np.add.at(d_codebook, ids, 2 * (z_q - z_e) / n)
```

## Repeated codes

Several vectors can choose the same code. `np.add.at` adds every contribution, while plain `d_codebook[ids] += ...` would keep only one of them.
