import numpy as np
from nopelo_testing import case, check


@case()
def without_smoothing_the_rows_are_relative_frequencies(solution):
    out = solution.bigram_probs(np.array([0, 1, 0, 1, 1]), 2, alpha=0.0)
    check.value(out, [[0.0, 1.0], [0.5, 0.5]])


@case()
def every_row_sums_to_one(solution):
    toks = np.random.default_rng(0).integers(0, 5, size=40)
    check.value(solution.bigram_probs(toks, 5, 0.3).sum(axis=1), np.ones(5))


@case()
def a_word_never_seen_gets_a_uniform_row_with_smoothing(solution):
    out = solution.bigram_probs(np.array([0, 1, 0]), 3)
    check.value(out[2], [1 / 3, 1 / 3, 1 / 3])


@case()
def an_unseen_row_is_uniform_even_without_smoothing(solution):
    out = solution.bigram_probs(np.array([0, 1, 0]), 3, alpha=0.0)
    check.value(out[2], [1 / 3, 1 / 3, 1 / 3])
    check.value(out[0], [0, 1, 0])


@case()
def the_direction_is_previous_to_next(solution):
    out = solution.bigram_probs(np.array([0, 1, 1, 1]), 2, alpha=0.0)
    check.value(out, [[0, 1], [0, 1]])
    out2 = solution.bigram_probs(np.array([1, 0, 0, 0]), 2, alpha=0.0)
    check.value(out2, [[1, 0], [1, 0]])


@case()
def the_smoothing_adds_alpha_times_v_to_the_denominator(solution):
    out = solution.bigram_probs(np.array([0, 0, 0]), 4, alpha=0.5)
    check.value(out[0], np.array([2.5, 0.5, 0.5, 0.5]) / 4.0)


@case()
def a_single_token_has_no_pairs(solution):
    out = solution.bigram_probs(np.array([2]), 3, alpha=1.0)
    check.value(out, np.full((3, 3), 1 / 3))


@case()
def the_input_is_not_changed(solution):
    t = np.array([0, 1, 0])
    solution.bigram_probs(t, 2)
    check.value(t, [0, 1, 0])


@case(check_type="shape")
def shape(solution):
    check.shape(solution.bigram_probs(np.array([0, 1, 2, 3]), 6), (6, 6))


@case(check_type="edge")
def a_token_id_out_of_range_raises(solution):
    check.raises(lambda: solution.bigram_probs(np.array([0, 3]), 3), ValueError)


@case(check_type="edge")
def a_negative_id_raises(solution):
    check.raises(lambda: solution.bigram_probs(np.array([0, -1]), 3), ValueError)


@case(check_type="edge")
def a_negative_alpha_raises(solution):
    check.raises(lambda: solution.bigram_probs(np.array([0, 1]), 2, alpha=-1.0), ValueError)
