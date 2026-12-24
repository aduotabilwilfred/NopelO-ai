## The bug: forming probabilities that can overflow or underflow

`np.exp(z)` overflows to `inf` for logits above about 709, and the ratio becomes `nan`. Even after subtracting the max, a confidently wrong class can have a probability that underflows to exactly 0, and `np.log(0)` is `-inf`.

## The fix: stay in log space

```
shifted = z - z.max(axis=1, keepdims=True)
log_probs = shifted - np.log(np.exp(shifted).sum(axis=1, keepdims=True))
loss = -mean(log_probs[range(n), labels])
```

The row sum now contains `exp(0) = 1`, so its log is finite, and the answer is exact for any logits.

## How to find it yourself

Print `logits.max()` just before the first bad loss. If it is in the hundreds, you have found it.
