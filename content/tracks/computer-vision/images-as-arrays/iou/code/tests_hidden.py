import numpy as np
from nopelo_testing import case, check


@case()
def identical_boxes_have_iou_one(solution):
    b = np.array([[1.0, 2, 5, 7]])
    check.value(solution.iou(b, b), [[1.0]])


@case()
def boxes_far_apart_in_both_directions_give_zero(solution):
    check.value(solution.iou(np.array([[0.0, 0, 4, 4]]), np.array([[5.0, 5, 6, 6]])), [[0.0]])


@case()
def boxes_that_only_touch_give_zero(solution):
    check.value(solution.iou(np.array([[0.0, 0, 1, 1]]), np.array([[1.0, 0, 2, 1]])), [[0.0]])


@case()
def a_box_inside_another(solution):
    check.value(solution.iou(np.array([[0.0, 0, 4, 4]]), np.array([[1.0, 1, 3, 3]])), [[4 / 16]])


@case()
def the_table_is_n_by_m(solution):
    a = np.array([[0.0, 0, 2, 2], [0, 0, 1, 1]]); b = np.array([[0.0, 0, 2, 2], [1, 1, 3, 3], [10, 10, 11, 11]])
    out = solution.iou(a, b)
    check.shape(out, (2, 3))
    check.value(out[0], [1.0, 1 / 7, 0.0])
    check.value(out[1], [0.25, 0.0, 0.0])


@case()
def half_overlap(solution):
    check.value(solution.iou(np.array([[0.0, 0, 2, 2]]), np.array([[0.0, 0, 1, 2]])), [[0.5]])


@case()
def it_is_symmetric(solution):
    rng = np.random.default_rng(0)
    a = np.sort(rng.uniform(0, 10, size=(4, 2, 2)), axis=1).reshape(4, 4)[:, [0, 2, 1, 3]]
    b = np.sort(rng.uniform(0, 10, size=(3, 2, 2)), axis=1).reshape(3, 4)[:, [0, 2, 1, 3]]
    a = np.stack([a[:, 0], a[:, 1], a[:, 2], a[:, 3]], axis=1); b = np.stack([b[:, 0], b[:, 1], b[:, 2], b[:, 3]], axis=1)
    a = np.column_stack([np.minimum(a[:, 0], a[:, 2]), np.minimum(a[:, 1], a[:, 3]), np.maximum(a[:, 0], a[:, 2]), np.maximum(a[:, 1], a[:, 3])])
    b = np.column_stack([np.minimum(b[:, 0], b[:, 2]), np.minimum(b[:, 1], b[:, 3]), np.maximum(b[:, 0], b[:, 2]), np.maximum(b[:, 1], b[:, 3])])
    check.value(solution.iou(a, b), solution.iou(b, a).T)


@case(check_type="edge")
def two_boxes_with_no_area_give_zero_not_nan(solution):
    out = solution.iou(np.array([[1.0, 1, 1, 1]]), np.array([[1.0, 1, 1, 1]]))
    check.finite(out)
    check.value(out, [[0.0]])


@case(check_type="edge")
def a_reversed_box_raises(solution):
    check.raises(lambda: solution.iou(np.array([[2.0, 0, 0, 2]]), np.array([[0.0, 0, 1, 1]])), ValueError)


@case(check_type="edge")
def boxes_with_the_wrong_width_raise(solution):
    check.raises(lambda: solution.iou(np.zeros((1, 3)), np.zeros((1, 4))), ValueError)
