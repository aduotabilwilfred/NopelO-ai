import numpy as np
from nopelo_testing import case, check


def _data(seed=0, G=4, T=5):
    r = np.random.default_rng(seed); lp = -r.random((G, T)) * 2; mask = (np.arange(T)[None] < r.integers(1, T + 1, G)[:, None]).astype(int)
    return lp, lp + r.normal(0, 0.4, (G, T)), lp + r.normal(0, 0.4, (G, T)), r.normal(size=G), mask


def _ref(lp, old, ref, r, mask, eps=0.2, beta=0.04):
    A = (r - np.mean(r)) / np.std(r); out = []
    for i in range(len(r)):
        js = []
        for t in range(lp.shape[1]):
            if mask[i, t]:
                rho = np.exp(lp[i, t] - old[i, t]); x = np.exp(ref[i, t] - lp[i, t])
                js.append(min(rho * A[i], min(max(rho, 1 - eps), 1 + eps) * A[i]) - beta * (x - np.log(x) - 1))
        out.append(np.mean(js))
    return -np.mean(out)


@case()
def matches_the_objective(solution):
    for s in range(4):
        d = _data(s)
        check.value(solution.grpo_loss(*d), _ref(*d))
        check.value(solution.grpo_loss(*d, eps=0.05, beta=0.5), _ref(*d, eps=0.05, beta=0.5))


@case()
def padding_is_ignored_even_when_it_is_garbage(solution):
    lp, old, ref, r, mask = _data(5); want = _ref(lp, old, ref, r, mask)
    bad = [np.where(mask == 1, a, v) for a, v in ((lp, -np.inf), (old, np.nan), (ref, 900.0))]
    check.value(solution.grpo_loss(*bad, r, mask), want)


@case()
def long_answers_do_not_count_more(solution):
    T = 10; mask = np.ones((2, T), dtype=int); mask[0, 1:] = 0
    old = np.zeros((2, T)); lp = old.copy(); lp[1] = np.log(1.1)
    check.value(solution.grpo_loss(lp, old, lp, [1.0, 0.0], mask), -(1.0 - 1.1) / 2)


@case()
def the_clip_stops_the_reward_for_going_further(solution):
    old = np.zeros((2, 1)); f = lambda d: solution.grpo_loss(np.array([[d], [0.0]]), old, np.array([[d], [0.0]]), [1.0, 0.0], np.ones((2, 1)))
    check.value(f(0.5), f(2.0))


@case(check_type="edge")
def equal_rewards_give_no_signal(solution):
    check.value(solution.group_advantages([0.1, 0.1, 0.1]), [0.0, 0.0, 0.0])
    lp, old, _, _, mask = _data(6)
    check.value(solution.grpo_loss(lp, old, lp, [2.0] * 4, mask), 0.0)
