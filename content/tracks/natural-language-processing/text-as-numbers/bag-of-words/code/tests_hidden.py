import numpy as np
from nopelo_testing import case, check


@case()
def case_does_not_matter(solution):
    check.value(solution.bag_of_words("Cat CAT cAt", ["cat"]), [3])


@case()
def punctuation_is_not_part_of_a_word(solution):
    check.value(solution.bag_of_words("cat, cat. cat! (cat)", ["cat"]), [4])


@case()
def apostrophes_stay_inside_words(solution):
    check.value(solution.bag_of_words("Don't stop, don't go. Do not.", ["don't", "do", "t"]), [2, 1, 0])


@case()
def counts_are_counts_not_presence(solution):
    check.value(solution.bag_of_words("a a a b", ["a", "b"]), [3, 1])


@case()
def unknown_words_are_ignored(solution):
    check.value(solution.bag_of_words("zebra zebra apple", ["apple"]), [1])


@case()
def digits_are_tokens(solution):
    check.value(solution.bag_of_words("route 66 and route 66", ["66", "route"]), [2, 2])


@case()
def an_empty_text_gives_zeros(solution):
    check.value(solution.bag_of_words("", ["a", "b"]), [0, 0])


@case()
def the_order_of_the_vocabulary_decides_the_order_of_the_vector(solution):
    check.value(solution.bag_of_words("x y y", ["y", "x"]), [2, 1])


@case(check_type="shape")
def length_and_type(solution):
    out = solution.bag_of_words("hello world", ["a", "b", "c", "d", "e"])
    check.shape(out, (5,))
    check.value(bool(np.issubdtype(out.dtype, np.integer)), True)


@case(check_type="edge")
def duplicate_vocabulary_words_raise(solution):
    check.raises(lambda: solution.bag_of_words("a b", ["a", "a"]), ValueError)


@case(check_type="edge")
def a_non_string_text_raises(solution):
    check.raises(lambda: solution.bag_of_words(42, ["a"]), ValueError)
