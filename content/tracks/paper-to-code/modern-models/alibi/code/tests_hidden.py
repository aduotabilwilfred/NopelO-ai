import numpy as np
from nopelo_testing import case, check


def _ref(q, k, v):
    n, T, d = q.shape; out = np.zeros_like(v)
    for h in range(n):
        m = 2 ** (-8 * (h + 1) / n)
        for i in range(T):
            s = np.array([q[h, i] @ k[h, j] / np.sqrt(d) - m * (i - j) for j in range(i + 1)])
            w = np.exp(s - s.max()); out[h, i] = (w / w.sum()) @ v[h, :i + 1]
    return out


@case()
def slopes_for_other_head_counts(solution):
    check.value(solution.alibi_slopes(4), [2.0 ** -2, 2.0 ** -4, 2.0 ** -6, 2.0 ** -8])
    check.value(solution.alibi_slopes(16)[:3], [2 ** -0.5, 0.5, 2 ** -1.5])


@case()
def matches_a_loop_version(solution):
    r = np.random.default_rng(0)
    for shape in ((2, 5, 4), (4, 6, 3)):
        q, k, v = (r.normal(size=shape) for _ in range(3))
        check.value(solution.alibi_attention(q, k, v), _ref(q, k, v))


@case()
def the_future_is_hidden(solution):
    r = np.random.default_rng(1); q, k, v = (r.normal(size=(2, 6, 4)) for _ in range(3)); k2, v2 = k.copy(), v.copy()
    k2[:, 4:] += 9; v2[:, 4:] += 9
    check.value(solution.alibi_attention(q, k, v)[:, :4], solution.alibi_attention(q, k2, v2)[:, :4])


@case()
def only_the_distance_matters(solution):
    # The same pattern later in the sequence, with unreachable tokens before it, gives the same outputs.
    r = np.random.default_rng(2); q, k, v = (r.normal(size=(1, 4, 2)) for _ in range(3))
    q1 = np.concatenate([q, np.full((1, 4, 1), 300.0)], -1); k1 = np.concatenate([k, np.full((1, 4, 1), 9.0)], -1); v1 = np.concatenate([v, v[..., :1]], -1)
    pad = np.zeros((1, 3, 3)); a = solution.alibi_attention(q1, k1, v1)
    b = solution.alibi_attention(np.concatenate([pad, q1], 1), np.concatenate([pad, k1], 1), np.concatenate([pad + 5, v1], 1))
    check.value(b[:, 3:], a)


@case(check_type="stability")
def large_scores(solution):
    r = np.random.default_rng(3)
    check.finite(solution.alibi_attention(100 * r.normal(size=(2, 4, 4)), 100 * r.normal(size=(2, 4, 4)), np.ones((2, 4, 4))))
