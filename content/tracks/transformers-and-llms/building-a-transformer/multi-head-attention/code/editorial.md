## Approach: cut the width into heads, and glue it back

Multi-head attention runs several smaller attentions side by side, each free to focus on a different pattern. The two functions here do the bookkeeping: split a `(T, d)` matrix into `n_heads` slices of width `dh = d // n_heads`, and merge them again.

```
def split_heads(x, n_heads):
    T, d = x.shape
    return x.reshape(T, n_heads, d // n_heads).transpose(1, 0, 2).copy()

def merge_heads(h):
    n, T, dh = h.shape
    return h.transpose(1, 0, 2).reshape(T, n * dh).copy()
```

## How the reshape works

Reshaping `(T, d)` to `(T, n_heads, dh)` cuts each row into consecutive blocks of `dh` numbers, so head `i` holds columns `i * dh` up to `(i + 1) * dh - 1`. The transpose then moves the head axis to the front, giving `(n_heads, T, dh)`, ready to run attention on each head.

## Check it on the example

The row 0 to 7 with two heads splits into [0, 1, 2, 3] for head 0 and [4, 5, 6, 7] for head 1. Merging puts them back side by side, giving the original row exactly.

## Why copy

A transpose is a view that shares memory. Copying makes the result independent, so changing it never changes the input.

## Details that are tested

Raise `ValueError` if `x` is not 2-D, if `n_heads < 1`, or if `d` is not divisible by `n_heads`. `merge_heads` needs a 3-D input.

## Common mistakes

Reshaping straight to `(n_heads, T, dh)`, which scrambles the columns across tokens. Forgetting that merge must undo split in the same order.
