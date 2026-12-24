import numpy as np
from nopelo_testing import case, check


P = np.array([[0.6, 0.3, 0.1], [0.2, 0.2, 0.6], [0.1, 0.8, 0.1]])
Q = np.array([[0.2, 0.3, 0.5], [0.5, 0.4, 0.1]])


def _runs(solution, n=12000, seed=0):
    r = np.random.default_rng(seed); draws = np.stack([r.choice(3, size=n, p=Q[t]) for t in (0, 1)], 1)
    return [solution.verify_draft(P, Q, d, r) for d in draws]


@case()
def the_first_token_follows_the_target(solution):
    first = [int(o[0]) for o in _runs(solution)]
    check.value(np.bincount(first, minlength=3) / len(first), P[0], atol=0.02)


@case()
def the_second_token_follows_the_target_too(solution):
    second = [int(o[1]) for o in _runs(solution, seed=1) if len(o) > 1]
    check.value(np.bincount(second, minlength=3) / len(second), P[1], atol=0.025)


@case()
def the_bonus_token_comes_from_the_extra_position(solution):
    third = [int(o[2]) for o in _runs(solution, seed=2) if len(o) > 2]
    check.value(np.bincount(third, minlength=3) / len(third), P[2], atol=0.03)


@case()
def acceptance_rate_is_the_overlap(solution):
    kept = np.mean([len(o) > 1 for o in _runs(solution, seed=3)])
    check.value(kept, np.minimum(P[0], Q[0]).sum(), atol=0.02)


@case()
def everything_after_a_rejection_is_dropped(solution):
    p = np.array([[0.0, 1.0], [0.5, 0.5], [0.5, 0.5]]); q = np.array([[1.0, 0.0], [0.5, 0.5]])
    check.value(solution.verify_draft(p, q, [0, 1], np.random.default_rng(0)), [1])


@case(check_type="edge")
def an_empty_draft(solution):
    check.value(solution.verify_draft(np.array([[0.0, 0.0, 1.0]]), np.zeros((0, 3)), [], np.random.default_rng(0)), [2])
