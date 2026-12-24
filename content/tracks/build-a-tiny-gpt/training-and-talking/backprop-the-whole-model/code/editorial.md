## A block, backwards

Undo the MLP branch first, because it ran last.

```
dn2, ... = mlp_backward(dout, c_mlp)
dx, ... = layer_norm_backward(dn2, c_ln2)
dout = dout + dx                       # residual: straight road + branch
dn1, ... = attention_backward(dout, c_att)
dx, ... = layer_norm_backward(dn1, c_ln1)
return dout + dx, grads
```

## The whole model

Start from `dlogits`. The head is a linear layer, then comes the final norm, then the blocks in reverse order. What arrives at the bottom is the gradient of the embedded input.

## Embeddings

`embed` picks rows, so its backward pass adds gradients back into those rows: `np.add.at(grads["tok"], idx, d)`. Positions were shared across the batch, so theirs is a sum over it.

## You just wrote autograd by hand

Every number a framework computes in `loss.backward()` for this model, you now compute yourself, and the finite differences agree.
