`batch_norm(x, gamma, beta, eps=1e-5)` takes `x` with shape `(batch, features)` and returns

    gamma * (x - mean) / sqrt(var + eps) + beta

where `mean` and `var` (population variance) are computed **per feature, over the batch**. `gamma` and `beta` have shape `(features,)`.

The code below computes the statistics over the wrong axis. Fix it.
