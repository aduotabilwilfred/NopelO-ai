Implement `attend_with_cache(q, k_new, v_new, cache_k, cache_v)` for one decoding step of single-head attention.

- `q` and `k_new` have shape `(d,)`, `v_new` has shape `(d_v,)`.
- `cache_k` has shape `(t, d)` and `cache_v` has shape `(t, d_v)`; `t` may be `0`.
- Append `k_new` and `v_new` to the caches (as the **last** row), then let `q` attend over **all** the keys: `softmax(K @ q / sqrt(d))`, and take the weighted sum of the rows of `V`.

Return `(out, new_cache_k, new_cache_v)`, where `out` has shape `(d_v,)` and the new caches have `t + 1` rows.

    attend_with_cache(np.zeros(1), np.array([1.]), np.array([4.]), np.array([[1.]]), np.array([[2.]]))
    # out [3.], caches with 2 rows

## Constraints

- Raise `ValueError` if the shapes do not fit together, or if `q`, `k_new` or `v_new` contain `nan` or `inf`.
- The softmax must be stable for large scores. Do not change the arrays passed in.
