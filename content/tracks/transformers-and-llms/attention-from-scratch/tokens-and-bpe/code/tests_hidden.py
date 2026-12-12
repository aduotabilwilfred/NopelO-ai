import numpy as np
from nopelo_testing import case, check


@case()
def an_even_run(solution):
    check.value(solution.bpe_merge([5, 5, 5, 5], (5, 5), 7), [7, 7])


@case()
def the_pair_must_be_in_order(solution):
    check.value(solution.bpe_merge([1, 2, 1], (2, 1), 9), [1, 9])
    check.value(solution.bpe_merge([2, 1], (1, 2), 9), [2, 1])


@case()
def no_match_leaves_the_text_alone(solution):
    check.value(solution.bpe_merge([1, 3, 2, 4], (1, 2), 9), [1, 3, 2, 4])


@case()
def keeps_the_last_token(solution):
    check.value(solution.bpe_merge([4, 1, 2, 8], (1, 2), 9), [4, 9, 8])
    check.value(solution.bpe_merge([3, 1], (1, 2), 9), [3, 1])


@case()
def empty_and_single(solution):
    check.value(solution.bpe_merge([], (1, 2), 9), np.zeros(0))
    check.value(solution.bpe_merge([1], (1, 2), 9), [1])


@case()
def the_input_is_not_changed(solution):
    t = [1, 2, 3]
    solution.bpe_merge(t, (1, 2), 9)
    check.value(t, [1, 2, 3])


@case(check_type="shape")
def merging_shortens_the_list(solution):
    check.shape(np.array(solution.bpe_merge([1, 2, 1, 2, 1, 2], (1, 2), 9)), (3,))


@case(check_type="edge")
def a_pair_of_three_raises(solution):
    check.raises(lambda: solution.bpe_merge([1, 2, 3], (1, 2, 3), 9), ValueError)


@case(check_type="edge")
def reusing_an_id_raises(solution):
    check.raises(lambda: solution.bpe_merge([1, 2, 9], (1, 2), 9), ValueError)
