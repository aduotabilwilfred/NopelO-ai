import numpy as np
from nopelo_testing import case, check


@case()
def two_clear_clusters(solution):
    X = np.array([[0.0, 0.0], [0.0, 1.0], [1.0, 0.0], [9.0, 9.0], [9.0, 8.0], [8.0, 9.0]])
    y = np.array([0, 0, 0, 1, 1, 1])
    check.value(solution.knn_predict(X, y, np.array([[0.5, 0.5], [8.5, 8.5], [1.0, 1.0]]), 3), [0, 1, 0])


@case()
def k_changes_the_answer(solution):
    X = np.array([[1.0], [2.0], [3.0], [10.0]])
    y = np.array([0, 2, 2, 1])
    check.value(solution.knn_predict(X, y, np.array([[0.0]]), 1), [0])
    check.value(solution.knn_predict(X, y, np.array([[0.0]]), 3), [2])


@case()
def a_vote_is_a_majority_not_an_average_of_labels(solution):
    X = np.array([[1.0], [2.0], [3.0], [10.0]])
    y = np.array([0, 2, 2, 1])
    check.value(solution.knn_predict(X, y, np.array([[0.0]]), 3), [2])


@case()
def euclidean_not_manhattan(solution):
    X = np.array([[3.0, 3.0], [5.0, 0.0]])
    y = np.array([0, 1])
    check.value(solution.knn_predict(X, y, np.array([[0.0, 0.0]]), 1), [0])


@case()
def the_nearest_points_not_the_farthest(solution):
    X = np.array([[0.0], [1.0], [100.0]])
    y = np.array([1, 1, 0])
    check.value(solution.knn_predict(X, y, np.array([[0.2]]), 2), [1])


@case()
def tied_votes_go_to_the_smaller_label(solution):
    X = np.array([[1.0], [2.0], [3.0], [4.0]])
    y = np.array([3, 5, 5, 3])
    check.value(solution.knn_predict(X, y, np.array([[2.5]]), 2), [5])
    check.value(solution.knn_predict(X, y, np.array([[2.5]]), 4), [3])


@case()
def tied_distances_keep_the_earlier_point(solution):
    X = np.array([[1.0], [3.0]])
    y = np.array([4, 2])
    check.value(solution.knn_predict(X, y, np.array([[2.0]]), 1), [4])


@case()
def k_equal_to_the_training_size_is_the_global_majority(solution):
    X = np.arange(6.0).reshape(-1, 1)
    y = np.array([1, 1, 1, 0, 0, 2])
    check.value(solution.knn_predict(X, y, np.array([[100.0], [-100.0]]), 6), [1, 1])


@case()
def matches_a_loop_on_random_data(solution):
    rng = np.random.default_rng(0)
    X = rng.normal(size=(40, 3))
    y = rng.integers(0, 3, size=40)
    Q = rng.normal(size=(15, 3))
    out = []
    for q in Q:
        d = np.sqrt(((X - q) ** 2).sum(axis=1))
        idx = np.argsort(d, kind="stable")[:5]
        out.append(int(np.argmax(np.bincount(y[idx]))))
    check.value(solution.knn_predict(X, y, Q, 5), out)


@case()
def the_inputs_are_not_changed(solution):
    X = np.array([[1.0], [2.0]])
    y = np.array([0, 1])
    Q = np.array([[1.4]])
    solution.knn_predict(X, y, Q, 1)
    check.value(X, [[1], [2]])
    check.value(y, [0, 1])
    check.value(Q, [[1.4]])


@case(check_type="shape")
def one_label_per_query(solution):
    out = solution.knn_predict(np.zeros((5, 2)) + np.arange(5)[:, None], np.array([0, 1, 0, 1, 0]), np.ones((7, 2)), 3)
    check.shape(out, (7,))
    check.value(bool(np.issubdtype(out.dtype, np.integer)), True)


@case(check_type="edge")
def k_of_zero_raises(solution):
    check.raises(lambda: solution.knn_predict(np.ones((3, 1)), np.array([0, 1, 0]), np.ones((1, 1)), 0), ValueError)


@case(check_type="edge")
def k_above_the_training_size_raises(solution):
    check.raises(lambda: solution.knn_predict(np.ones((3, 1)), np.array([0, 1, 0]), np.ones((1, 1)), 4), ValueError)


@case(check_type="edge")
def a_feature_count_mismatch_raises(solution):
    check.raises(lambda: solution.knn_predict(np.ones((3, 2)), np.array([0, 1, 0]), np.ones((1, 3)), 1), ValueError)


@case(check_type="edge")
def labels_that_are_not_integers_raise(solution):
    check.raises(lambda: solution.knn_predict(np.ones((3, 1)), np.array([0.5, 1.0, 0.0]), np.ones((1, 1)), 1), ValueError)
