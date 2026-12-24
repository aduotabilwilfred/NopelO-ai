import numpy as np
from nopelo_testing import case, check


def _data(seed=0, n=7, k=4, d=3):
    r = np.random.default_rng(seed)
    return r.normal(size=(n, d)), r.normal(size=(k, d)), r.normal(size=(n, d))


@case()
def nearest_by_euclidean_distance(solution):
    z, c, _ = _data(0, n=40, k=9); c[2] *= 6
    want = [int(np.argmin([np.linalg.norm(v - e) for e in c])) for v in z]
    zq, ids = solution.quantise(z, c)
    check.value(ids, want)
    check.value(zq, c[want])


@case()
def encoder_gradient(solution):
    z, c, g = _data(1); zq = solution.quantise(z, c)[0]
    check.value(solution.vq_gradients(z, c, g, 0.4)[0], g + 0.4 * 2 * (z - zq) / 7)


@case()
def codebook_gradient_matches_its_own_term(solution):
    z, c, g = _data(2); ids = solution.quantise(z, c)[1]; dc = solution.vq_gradients(z, c, g)[1]
    f = lambda m: np.mean(((z - m[ids]) ** 2).sum(1)); num = np.zeros_like(c)
    for i in np.ndindex(c.shape):
        a, b = c.copy(), c.copy(); a[i] += 1e-5; b[i] -= 1e-5; num[i] = (f(a) - f(b)) / 2e-5
    check.value(dc, num, atol=1e-6)


@case()
def reconstruction_never_reaches_the_codebook(solution):
    z, c, g = _data(3)
    check.value(solution.vq_gradients(z, c, g)[1], solution.vq_gradients(z, c, g * 100)[1])


@case()
def beta_only_affects_the_encoder(solution):
    z, c, g = _data(4)
    check.value(solution.vq_gradients(z, c, g, 0.1)[1], solution.vq_gradients(z, c, g, 5.0)[1])


@case(check_type="edge")
def unused_codes_do_not_move(solution):
    z = np.zeros((3, 2)); c = np.array([[0.1, 0.0], [50.0, 50.0]])
    dc = solution.vq_gradients(z, c, np.zeros((3, 2)))[1]
    check.value(dc, [[0.2, 0.0], [0.0, 0.0]])


@case(check_type="edge")
def ties_go_to_the_first_code(solution):
    check.value(solution.quantise([[0.0]], [[1.0], [-1.0]])[1], [0])
