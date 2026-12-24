import numpy as np
from nopelo_testing import case, check


def _ref(a, b, tau):
    z = np.vstack([a, b]); M = len(z); n = M // 2; out = 0
    sim = lambda u, v: u @ v / np.linalg.norm(u) / np.linalg.norm(v)
    for i in range(M):
        j = (i + n) % M
        den = sum(np.exp(sim(z[i], z[k]) / tau) for k in range(M) if k != i)
        out -= np.log(np.exp(sim(z[i], z[j]) / tau) / den)
    return out / M


@case()
def matches_the_equation(solution):
    r = np.random.default_rng(0); a, b = r.normal(size=(5, 4)), r.normal(size=(5, 4))
    for tau in (0.1, 0.5, 2.0):
        check.value(solution.nt_xent(a, b, tau), _ref(a, b, tau))


@case()
def length_of_an_embedding_does_not_matter(solution):
    r = np.random.default_rng(1); a, b = r.normal(size=(4, 3)), r.normal(size=(4, 3))
    check.value(solution.nt_xent(a * 7, b * np.array([[1.0], [2.0], [3.0], [4.0]])), _ref(a, b, 0.5))


@case()
def swapping_the_views_changes_nothing(solution):
    r = np.random.default_rng(2); a, b = r.normal(size=(4, 3)), r.normal(size=(4, 3))
    check.value(solution.nt_xent(a, b), solution.nt_xent(b, a))


@case()
def matched_views_beat_shuffled_ones(solution):
    r = np.random.default_rng(3); a = r.normal(size=(6, 8)); b = a + 0.1 * r.normal(size=(6, 8))
    check.value(bool(solution.nt_xent(a, b) + 0.5 < solution.nt_xent(a, np.roll(b, 1, axis=0))), True)


@case(check_type="stability")
def a_tiny_temperature_is_finite(solution):
    r = np.random.default_rng(4)
    check.finite(solution.nt_xent(r.normal(size=(4, 3)), r.normal(size=(4, 3)), 0.001))
