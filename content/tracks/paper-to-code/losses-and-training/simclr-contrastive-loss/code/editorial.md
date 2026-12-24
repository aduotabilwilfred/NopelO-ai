## See it as classification

Stack the views and build the (2N, 2N) similarity matrix. Row i is then a set of logits, and the right class is the column of its partner.

```
np.fill_diagonal(logits, -np.inf)     # k != i
partner = np.concatenate([np.arange(n, 2 * n), np.arange(n)])
```

Setting the diagonal to minus infinity removes it from the sum, because exp(−∞) = 0.

## Small temperatures

At τ = 0.001 the logits reach 1000. Subtract each row's maximum before taking the exponential, as in any stable softmax.
