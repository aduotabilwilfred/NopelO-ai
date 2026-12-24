import numpy as np
from nopelo_testing import case, check


def _loops(x, qkv, proj, heads):
    B, T, d = x.shape; hd = d // heads; out = np.zeros((B, T, d))
    m = x @ qkv; q, k, v = m[..., :d], m[..., d:2 * d], m[..., 2 * d:]
    for b in range(B):
        for h in range(heads):
            s = slice(h * hd, (h + 1) * hd)
            for t in range(T):
                sc = np.array([q[b, t, s] @ k[b, u, s] for u in range(t + 1)]) / np.sqrt(hd)
                w = np.exp(sc - sc.max()); w /= w.sum()
                out[b, t, s] = sum(w[u] * v[b, u, s] for u in range(t + 1))
    return out @ proj


@case()
def matches_a_loop_version(solution):
    r = np.random.default_rng(0)
    for heads in (1, 2, 4):
        x, qkv, proj = r.normal(size=(2, 5, 8)), r.normal(size=(8, 24)), r.normal(size=(8, 8))
        check.value(solution.attention_forward(x, qkv, proj, heads)[0], _loops(x, qkv, proj, heads))


@case()
def later_tokens_never_change_earlier_outputs(solution):
    r = np.random.default_rng(1); x, qkv, proj = r.normal(size=(1, 6, 4)), r.normal(size=(4, 12)), r.normal(size=(4, 4))
    y = x.copy(); y[:, 4:] += 10
    a = solution.attention_forward(x, qkv, proj, 2)[0]; b = solution.attention_forward(y, qkv, proj, 2)[0]
    check.value(a[:, :4], b[:, :4])


@case(check_type="stability")
def huge_scores_stay_finite(solution):
    r = np.random.default_rng(2)
    check.finite(solution.attention_forward(r.normal(size=(1, 4, 4)) * 100, r.normal(size=(4, 12)), np.eye(4), 2)[0])


@case(check_type="shape")
def softmax_works_in_four_dimensions(solution):
    out = solution.softmax(np.random.default_rng(3).normal(size=(2, 3, 4, 5)))
    check.shape(out, (2, 3, 4, 5))
    check.value(np.sum(out, axis=-1), np.ones((2, 3, 4)))


@case(check_type="edge")
def a_single_token(solution):
    x = np.ones((1, 1, 2)); qkv = np.hstack([np.eye(2), np.eye(2), 3 * np.eye(2)])
    check.value(solution.attention_forward(x, qkv, np.eye(2), 1)[0], [[[3.0, 3.0]]])


@case(check_type="edge")
def earlier_steps_are_still_in_the_file(solution):
    for name in ["build_vocab", "encode", "decode", "get_batch", "init_params", "embed"]:
        getattr(solution, name)
