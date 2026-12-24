Implement the paper's loss for a batch.

    nt_xent(z1, z2, tau=0.5)

`z1` and `z2` have shape (N, d). Row n of each is a view of image n, so they form a positive pair. Among all 2N views:

    l(i, j) = -log( exp(sim(z_i, z_j) / tau) / sum over k != i of exp(sim(z_i, z_k) / tau) )

where sim is cosine similarity and k runs over all 2N views except i. Return the mean of l over the 2N ordered positive pairs, as a float.

## Constraints

- Must stay finite for tau as small as 0.001.
- N = 1 is allowed.
