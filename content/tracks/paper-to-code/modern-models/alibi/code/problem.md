Two functions.

`alibi_slopes(n)` returns the n slopes as an array: a geometric sequence that starts at 2^(-8/n) and has the same ratio.

`alibi_attention(q, k, v)` takes arrays of shape (n, T, d) for n heads and returns (n, T, d). For head h with slope m_h, position i attends to positions j <= i with weights

    softmax over j of ( q_i . k_j / sqrt(d) - m_h * (i - j) )

## Constraints

- No position attends to a later one.
- Must stay finite for scores in the thousands.
