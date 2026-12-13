import numpy as np
from nopelo_testing import case, check


@case(check_type="shape")
def one_row_per_label_and_one_column_per_class(solution):
    check.shape(solution.one_hot(np.array([0, 1, 4, 4]), 6), (4, 6))


@case()
def each_row_has_a_single_one_in_the_right_column(solution):
    labels = np.array([3, 3, 0, 2, 1, 3]); out = solution.one_hot(labels, 4)
    check.value(out.sum(axis=1), np.ones(6))
    check.value(out.argmax(axis=1), labels)


@case()
def unused_classes_give_empty_columns(solution):
    out = solution.one_hot(np.array([0, 0]), 3)
    check.value(out.sum(axis=0), [2, 0, 0])


@case()
def the_class_zero_is_the_first_column(solution):
    check.value(solution.one_hot(np.array([0]), 2), [[1, 0]])


@case()
def the_last_class_is_the_last_column(solution):
    check.value(solution.one_hot(np.array([4]), 5), [[0, 0, 0, 0, 1]])


@case()
def no_labels_gives_no_rows(solution):
    check.shape(solution.one_hot(np.array([], dtype=int), 3), (0, 3))


@case()
def the_result_holds_floats(solution):
    check.value(bool(np.issubdtype(solution.one_hot(np.array([1]), 2).dtype, np.floating)), True)


@case(check_type="edge")
def a_negative_label_raises(solution):
    check.raises(lambda: solution.one_hot(np.array([0, -1]), 3), ValueError)


@case(check_type="edge")
def a_label_equal_to_the_class_count_raises(solution):
    check.raises(lambda: solution.one_hot(np.array([0, 3]), 3), ValueError)


@case(check_type="edge")
def float_labels_raise(solution):
    check.raises(lambda: solution.one_hot(np.array([0.0, 1.0]), 3), ValueError)
