import numpy as np
from nopelo_testing import case, check


@case()
def the_output_follows_the_scores(solution):
    boxes = np.array([[0.0, 0, 1, 1], [5, 5, 6, 6], [10, 10, 11, 11]])
    check.value(solution.non_max_suppression(boxes, np.array([0.5, 0.9, 0.7]), 0.5), [1, 2, 0])


@case()
def the_higher_score_is_kept(solution):
    boxes = np.array([[0.0, 0, 10, 10], [1, 1, 11, 11]])
    check.value(solution.non_max_suppression(boxes, np.array([0.3, 0.8]), 0.5), [1])


@case()
def a_suppressed_box_cannot_suppress_others(solution):
    boxes = np.array([[0.0, 0, 2, 2], [1, 0, 3, 2], [2, 0, 4, 2]])
    check.value(solution.non_max_suppression(boxes, np.array([0.9, 0.8, 0.7]), 0.3), [0, 2])


@case()
def an_iou_equal_to_the_threshold_does_not_suppress(solution):
    boxes = np.array([[0.0, 0, 2, 2], [0, 0, 1, 2]])
    check.value(solution.non_max_suppression(boxes, np.array([0.9, 0.8]), 0.5), [0, 1])


@case()
def a_threshold_of_one_keeps_everything_not_identical(solution):
    boxes = np.array([[0.0, 0, 2, 2], [0, 0, 2, 2.5], [0, 0, 2, 3]])
    check.value(solution.non_max_suppression(boxes, np.array([0.9, 0.8, 0.7]), 1.0), [0, 1, 2])


@case()
def a_threshold_of_zero_keeps_only_disjoint_boxes(solution):
    boxes = np.array([[0.0, 0, 2, 2], [1, 1, 3, 3], [5, 5, 6, 6]])
    check.value(solution.non_max_suppression(boxes, np.array([0.9, 0.8, 0.7]), 0.0), [0, 2])


@case()
def equal_scores_keep_the_lower_index(solution):
    boxes = np.array([[0.0, 0, 10, 10], [0, 0, 10, 10]])
    check.value(solution.non_max_suppression(boxes, np.array([0.5, 0.5]), 0.5), [0])


@case()
def a_single_box_is_kept(solution):
    check.value(solution.non_max_suppression(np.array([[0.0, 0, 1, 1]]), np.array([0.1]), 0.5), [0])


@case(check_type="shape")
def returns_integer_indices(solution):
    out = solution.non_max_suppression(np.array([[0.0, 0, 1, 1], [3, 3, 4, 4]]), np.array([0.2, 0.6]), 0.5)
    check.shape(out, (2,))
    check.value(bool(np.issubdtype(out.dtype, np.integer)), True)


@case(check_type="edge")
def a_threshold_above_one_raises(solution):
    check.raises(lambda: solution.non_max_suppression(np.zeros((1, 4)), np.zeros(1), 1.5), ValueError)


@case(check_type="edge")
def mismatched_scores_raise(solution):
    check.raises(lambda: solution.non_max_suppression(np.zeros((3, 4)), np.zeros(2), 0.5), ValueError)
