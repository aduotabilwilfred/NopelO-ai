Implement `mlp_forward(X, layers)`. `layers` is a list of `(W, b)` pairs. Pass `X` through every layer as `h = h @ W + b`, applying **ReLU after every layer except the last**. Return the final `h`.

    layers = [(np.array([[1., -1.], [1., 1.]]), np.zeros(2)), (np.array([[1.], [-2.]]), np.array([0.5]))]
    mlp_forward(np.array([[1., 2.]]), layers)    # [[1.5]]

## Constraints

- Raise `ValueError` if `layers` is empty, or if a layer's shapes do not fit the layer before it.
- Do not change the inputs.
