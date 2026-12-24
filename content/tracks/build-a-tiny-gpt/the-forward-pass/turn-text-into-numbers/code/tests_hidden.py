import numpy as np
from nopelo_testing import case, check


@case()
def round_trip(solution):
    text = "To be, or not to be?\nThat is it."
    v = solution.build_vocab(text)
    check.value(solution.decode(solution.encode(text, v), v) == text, True)


@case()
def vocabulary_order_does_not_depend_on_the_text(solution):
    check.value(list(solution.build_vocab("zebra")) == list(solution.build_vocab("arbez")), True)


@case()
def spaces_and_newlines_count(solution):
    check.value(len(solution.build_vocab("a b\na")), 4)


@case(check_type="edge")
def unknown_character_raises(solution):
    check.raises(lambda: solution.encode("abz", ["a", "b"]), ValueError)


@case(check_type="edge")
def ids_are_integers_even_when_empty(solution):
    for t in ("ab", ""):
        out = solution.encode(t, ["a", "b"])
        check.shape(out, (len(t),))
        check.value(np.issubdtype(np.asarray(out).dtype, np.integer), True)
