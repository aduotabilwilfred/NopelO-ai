import numpy as np
from nopelo_testing import case, check


def _ref(Q, K, V):
    f = lambda x: np.where(x > 0, x + 1, np.exp(x)); out = np.zeros_like(V)
    for i in range(len(Q)):
        w = np.array([f(Q[i]) @ f(K[j]) for j in range(i + 1)])
        out[i] = w @ V[:i + 1] / w.sum()
    return out


def _data(seed, T=9, d=4, m=3):
    r = np.random.default_rng(seed)
    return r.normal(size=(T, d)), r.normal(size=(T, d)), r.normal(size=(T, m))


@case()
def matches_the_equation(solution):
    Q, K, V = _data(0)
    check.value(solution.linear_attention(Q, K, V), _ref(Q, K, V))


@case()
def step_by_step_gives_the_same_outputs(solution):
    Q, K, V = _data(1); state, out = None, []
    for q, k, v in zip(Q, K, V):
        o, state = solution.linear_attention_step(q, k, v, state); out.append(o)
    check.value(out, _ref(Q, K, V))


@case()
def the_state_does_not_grow(solution):
    def size(s):
        return sum(size(x) for x in (s.values() if isinstance(s, dict) else s)) if isinstance(s, (tuple, list, dict)) else np.size(s)
    Q, K, V = _data(2, T=30); state, sizes = None, []
    for q, k, v in zip(Q, K, V):
        _, state = solution.linear_attention_step(q, k, v, state); sizes.append(size(state))
    check.value(sizes[-1], sizes[0])


@case()
def an_old_state_can_be_reused(solution):
    Q, K, V = _data(3, T=3)
    _, s = solution.linear_attention_step(Q[0], K[0], V[0], None)
    a, _ = solution.linear_attention_step(Q[1], K[1], V[1], s)
    b, _ = solution.linear_attention_step(Q[1], K[1], V[1], s)
    check.value(a, b)


@case()
def the_future_is_hidden(solution):
    Q, K, V = _data(4); K2, V2 = K.copy(), V.copy(); K2[5:] += 3; V2[5:] -= 3
    check.value(solution.linear_attention(Q, K, V)[:5], solution.linear_attention(Q, K2, V2)[:5])


@case(check_type="stability")
def large_inputs_are_finite(solution):
    Q, K, V = _data(5)
    check.finite(solution.linear_attention(Q * 900, K * 900, V))
