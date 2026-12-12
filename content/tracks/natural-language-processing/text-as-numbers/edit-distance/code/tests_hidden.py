import numpy as np
from nopelo_testing import case, check


@case()
def identical_strings_have_distance_zero(solution):
    check.value(solution.edit_distance("language", "language"), 0)
    check.value(solution.edit_distance("", ""), 0)


@case()
def an_insertion_and_a_deletion(solution):
    check.value(solution.edit_distance("flaw", "lawn"), 2)
    check.value(solution.edit_distance("cat", "cats"), 1)
    check.value(solution.edit_distance("cats", "cat"), 1)


@case()
def a_substitution_costs_one(solution):
    check.value(solution.edit_distance("cat", "cut"), 1)
    check.value(solution.edit_distance("abc", "xyz"), 3)


@case()
def it_is_symmetric(solution):
    for a, b in [("sunday", "saturday"), ("intention", "execution"), ("a", "bcd")]:
        check.value(solution.edit_distance(a, b), solution.edit_distance(b, a))


@case()
def known_distances(solution):
    check.value(solution.edit_distance("sunday", "saturday"), 3)
    check.value(solution.edit_distance("intention", "execution"), 5)
    check.value(solution.edit_distance("horse", "ros"), 3)


@case()
def case_matters(solution):
    check.value(solution.edit_distance("Cat", "cat"), 1)


@case()
def it_respects_the_triangle_bounds(solution):
    check.value(solution.edit_distance("a", "abcdef"), 5)
    check.value(solution.edit_distance("abcdef", "abcdef"[::-1]), 6)


@case()
def a_longer_pair_matches_a_reference(solution):
    a = "the quick brown fox jumps"; b = "a quick brown dog jumped"
    D = [[0] * (len(b) + 1) for _ in range(len(a) + 1)]
    for i in range(len(a) + 1):
        D[i][0] = i
    for j in range(len(b) + 1):
        D[0][j] = j
    for i in range(1, len(a) + 1):
        for j in range(1, len(b) + 1):
            D[i][j] = min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (a[i - 1] != b[j - 1]))
    check.value(solution.edit_distance(a, b), D[-1][-1])


@case(check_type="edge")
def a_non_string_raises(solution):
    check.raises(lambda: solution.edit_distance("abc", 123), ValueError)
