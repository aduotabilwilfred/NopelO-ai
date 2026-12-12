import numpy as np
from nopelo_testing import case, check


@case()
def matches_a_reference(solution):
    X = np.random.default_rng(0).integers(0, 5, size=(6, 8)).astype(float); X[0] = 0; X[:, 7] = 0
    N = 6; df = (X > 0).sum(0); idf = np.log((1 + N) / (1 + df)) + 1
    tf = np.array([r / r.sum() if r.sum() else r for r in X])
    check.value(solution.tf_idf(X), tf * idf)


@case()
def a_word_in_every_document_gets_idf_one(solution):
    X = np.array([[1.0, 1.0], [3.0, 1.0], [2.0, 2.0]])
    out = solution.tf_idf(X)
    check.value(out[:, 0], X[:, 0] / X.sum(axis=1))


@case()
def a_rarer_word_weighs_more_at_equal_frequency(solution):
    X = np.array([[1.0, 1.0], [1.0, 0.0], [1.0, 0.0]])
    out = solution.tf_idf(X)
    check.value(bool(out[0, 1] > out[0, 0]), True)


@case()
def df_counts_documents_not_occurrences(solution):
    X = np.array([[10.0, 1.0], [0.0, 1.0]])
    out = solution.tf_idf(X)
    check.value(out[0, 0], (10 / 11) * (np.log(3 / 2) + 1))


@case()
def tf_is_a_share_of_the_documents_own_words(solution):
    X = np.array([[1.0, 3.0], [0.0, 0.0]])
    out = solution.tf_idf(X)
    check.value(out[0, 1] / out[0, 0], 3 * (np.log(3 / 2) + 1) / (np.log(3 / 3) + 1) if False else 3 * (np.log(3 / 2) + 1) / (np.log(3 / 2) + 1))


@case(check_type="edge")
def an_empty_document_gives_zeros(solution):
    out = solution.tf_idf(np.array([[0.0, 0.0], [1.0, 2.0]]))
    check.finite(out)
    check.value(out[0], [0.0, 0.0])


@case(check_type="edge")
def a_word_nobody_uses_stays_finite(solution):
    out = solution.tf_idf(np.array([[1.0, 0.0], [2.0, 0.0]]))
    check.finite(out)
    check.value(out[:, 1], [0.0, 0.0])


@case()
def the_input_is_not_changed(solution):
    X = np.array([[1.0, 2.0], [3.0, 0.0]])
    solution.tf_idf(X)
    check.value(X, [[1, 2], [3, 0]])


@case(check_type="shape")
def same_shape(solution):
    check.shape(solution.tf_idf(np.ones((4, 7))), (4, 7))


@case(check_type="edge")
def negative_counts_raise(solution):
    check.raises(lambda: solution.tf_idf(np.array([[1.0, -1.0]])), ValueError)


@case(check_type="edge")
def a_vector_raises(solution):
    check.raises(lambda: solution.tf_idf(np.array([1.0, 2.0])), ValueError)
