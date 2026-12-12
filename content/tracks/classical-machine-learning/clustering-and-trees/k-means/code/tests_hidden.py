import numpy as np
from nopelo_testing import case, check


def _reference(X, k, iters):
    c = X[:k].copy()
    for _ in range(iters):
        lab = np.argmin(((X[:, None, :] - c[None]) ** 2).sum(axis=2), axis=1)
        c = np.array([X[lab == j].mean(axis=0) if np.any(lab == j) else c[j] for j in range(k)])
    return c, np.argmin(((X[:, None, :] - c[None]) ** 2).sum(axis=2), axis=1)


@case()
def matches_a_reference_on_random_data(solution):
    X = np.random.default_rng(0).normal(size=(30, 2)) * 3
    for k, it in [(3, 4), (4, 10)]:
        c, lab = solution.kmeans(X, k, iters=it)
        rc, rl = _reference(X, k, it)
        check.value(c, rc)
        check.value(lab, rl)


@case()
def three_separated_blobs_are_found(solution):
    rng = np.random.default_rng(1)
    X = np.vstack([rng.normal(0, 0.3, size=(10, 2)), rng.normal(8, 0.3, size=(10, 2)), rng.normal([0, 8], 0.3, size=(10, 2))])
    X = X[[0, 10, 20] + [i for i in range(30) if i not in (0, 10, 20)]]
    c, lab = solution.kmeans(X, 3, iters=10)
    check.value(sorted(np.bincount(lab).tolist()), [10, 10, 10])


@case()
def zero_iterations_starts_from_the_first_points(solution):
    X = np.array([[5.0, 5.0], [1.0, 1.0], [6.0, 5.0], [0.0, 1.0]])
    c, lab = solution.kmeans(X, 2, iters=0)
    check.value(c, X[:2])
    check.value(lab, [0, 1, 0, 1])


@case()
def one_cluster_is_the_overall_mean(solution):
    X = np.random.default_rng(2).normal(size=(12, 3))
    c, lab = solution.kmeans(X, 1, iters=3)
    check.value(c[0], X.mean(axis=0))
    check.value(lab, np.zeros(12, dtype=int))


@case()
def the_final_labels_match_the_final_centroids(solution):
    X = np.random.default_rng(3).normal(size=(25, 2))
    c, lab = solution.kmeans(X, 3, iters=2)
    check.value(lab, np.argmin(((X[:, None, :] - c[None]) ** 2).sum(axis=2), axis=1))


@case()
def the_inertia_never_goes_up(solution):
    X = np.random.default_rng(4).normal(size=(40, 2)) * 2
    def inertia(c, lab):
        return float(((X - c[lab]) ** 2).sum())
    values = [inertia(*solution.kmeans(X, 4, iters=t)) for t in (1, 2, 4, 8)]
    check.value(bool(all(values[i + 1] <= values[i] + 1e-9 for i in range(3))), True)


@case()
def a_converged_run_does_not_move(solution):
    X = np.random.default_rng(5).normal(size=(30, 2))
    a = solution.kmeans(X, 3, iters=50)
    b = solution.kmeans(X, 3, iters=60)
    check.value(a[0], b[0])
    check.value(a[1], b[1])


@case()
def an_empty_cluster_keeps_its_centroid(solution):
    X = np.array([[5.0], [5.0], [5.0], [10.0]])
    c, lab = solution.kmeans(X, 3, iters=2)
    check.finite(c)
    check.value(c, [[10.0], [5.0], [5.0]])


@case()
def the_inputs_are_not_changed(solution):
    X = np.array([[0.0], [2.0], [10.0], [12.0]])
    solution.kmeans(X, 2, iters=3)
    check.value(X, [[0], [2], [10], [12]])


@case(check_type="shape")
def centroids_and_labels_shapes(solution):
    c, lab = solution.kmeans(np.random.default_rng(6).normal(size=(9, 4)), 3, iters=2)
    check.shape(c, (3, 4))
    check.shape(lab, (9,))
    check.value(bool(np.issubdtype(lab.dtype, np.integer)), True)


@case(check_type="edge")
def k_above_n_raises(solution):
    check.raises(lambda: solution.kmeans(np.ones((3, 2)), 4), ValueError)


@case(check_type="edge")
def k_of_zero_raises(solution):
    check.raises(lambda: solution.kmeans(np.ones((3, 2)), 0), ValueError)


@case(check_type="edge")
def a_vector_raises(solution):
    check.raises(lambda: solution.kmeans(np.ones(5), 2), ValueError)
