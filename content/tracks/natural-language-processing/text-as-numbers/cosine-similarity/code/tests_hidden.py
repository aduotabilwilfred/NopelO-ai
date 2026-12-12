import numpy as np
from nopelo_testing import case, check


@case()
def length_does_not_matter(solution):
    out = solution.cosine_similarity_matrix(np.array([[2.0, 0.0], [5.0, 0.0], [0.0, 3.0]]))
    check.value(out, [[1, 1, 0], [1, 1, 0], [0, 0, 1]])


@case()
def the_matrix_is_symmetric_with_ones_on_the_diagonal(solution):
    X = np.random.default_rng(0).normal(size=(5, 4))
    out = solution.cosine_similarity_matrix(X)
    check.value(out, out.T)
    check.value(np.diag(out), np.ones(5))


@case()
def opposite_vectors_give_minus_one(solution):
    check.value(solution.cosine_similarity_matrix(np.array([[1.0, 2.0], [-1.0, -2.0]]))[0, 1], -1.0)


@case()
def matches_a_pairwise_loop(solution):
    X = np.random.default_rng(1).normal(size=(4, 6))
    exp = np.array([[a @ b / (np.linalg.norm(a) * np.linalg.norm(b)) for b in X] for a in X])
    check.value(solution.cosine_similarity_matrix(X), exp)


@case()
def rows_not_columns_are_the_documents(solution):
    X = np.array([[1.0, 0.0, 0.0], [0.0, 1.0, 0.0]])
    check.shape(solution.cosine_similarity_matrix(X), (2, 2))
    check.value(solution.cosine_similarity_matrix(X)[0, 1], 0.0)


@case(check_type="edge")
def a_zero_row_gives_zero_similarity_and_no_nan(solution):
    out = solution.cosine_similarity_matrix(np.array([[0.0, 0.0], [1.0, 1.0]]))
    check.finite(out)
    check.value(out, [[0, 0], [0, 1]])


@case()
def every_entry_stays_in_range(solution):
    X = np.random.default_rng(2).normal(size=(6, 3)) * 1e8
    out = solution.cosine_similarity_matrix(X)
    check.value(bool(out.max() <= 1.0 and out.min() >= -1.0), True)


@case()
def the_input_is_not_changed(solution):
    X = np.array([[3.0, 4.0]])
    solution.cosine_similarity_matrix(X)
    check.value(X, [[3, 4]])


@case(check_type="edge")
def a_vector_raises(solution):
    check.raises(lambda: solution.cosine_similarity_matrix(np.array([1.0, 2.0])), ValueError)


@case(check_type="edge")
def no_rows_raises(solution):
    check.raises(lambda: solution.cosine_similarity_matrix(np.zeros((0, 3))), ValueError)
