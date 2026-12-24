Two functions, for a batch of encoder outputs `z_e` of shape (N, d) and a codebook of shape (K, d).

`quantise(z_e, codebook)` returns `(z_q, ids)`: the nearest codebook row for each vector (Euclidean distance, the lowest index wins a tie) and its index.

`vq_gradients(z_e, codebook, d_zq, beta=0.25)` returns `(d_ze, d_codebook)`, the gradients of

    L = L_rec(z_q) + mean over n of [ ||sg[z_e] - e||^2 + beta * ||z_e - sg[e]||^2 ]

where `d_zq` is the gradient of L_rec with respect to z_q, sg means "treat as a constant", and the gradient of L_rec passes straight through from z_q to z_e.

## Constraints

- Codes that no vector chose get a zero gradient.
- A code chosen several times adds up its gradients.
