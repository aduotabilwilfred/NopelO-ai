import numpy as np
from nopelo_testing import case, check


@case()
def another_exact_assignment(solution):
    check.value(solution.kfold_assign(10, 3, seed=7), [1, 0, 0, 1, 1, 2, 2, 2, 0, 0])


@case()
def fold_sizes_differ_by_at_most_one(solution):
    for n, k in [(10, 3), (11, 4), (20, 7), (6, 6), (9, 2)]:
        sizes = np.bincount(solution.kfold_assign(n, k, seed=1), minlength=k)
        check.value(bool(sizes.max() - sizes.min() <= 1 and sizes.sum() == n), True)


@case()
def every_fold_number_is_used(solution):
    folds = solution.kfold_assign(15, 5, seed=2)
    check.value(sorted(set(folds.tolist())), [0, 1, 2, 3, 4])


@case()
def the_same_seed_repeats(solution):
    check.value(solution.kfold_assign(30, 5, seed=3), solution.kfold_assign(30, 5, seed=3))


@case()
def different_seeds_shuffle_differently(solution):
    a = solution.kfold_assign(40, 4, seed=0)
    b = solution.kfold_assign(40, 4, seed=1)
    check.value(bool(np.any(a != b)), True)


@case()
def the_assignment_is_actually_shuffled(solution):
    folds = solution.kfold_assign(40, 4, seed=5)
    check.value(bool(np.any(folds != np.arange(40) % 4)), True)
    check.value(bool(np.any(folds[:10] != 0)), True)


@case()
def leave_one_out(solution):
    folds = solution.kfold_assign(6, 6, seed=0)
    check.value(sorted(folds.tolist()), [0, 1, 2, 3, 4, 5])


@case()
def the_global_random_state_is_left_alone(solution):
    np.random.seed(5)
    expect = np.random.rand()
    np.random.seed(5)
    solution.kfold_assign(10, 3, seed=0)
    check.value(np.random.rand(), expect)


@case(check_type="shape")
def one_fold_per_sample(solution):
    out = solution.kfold_assign(12, 4)
    check.shape(out, (12,))
    check.value(bool(np.issubdtype(out.dtype, np.integer)), True)


@case(check_type="edge")
def k_below_two_raises(solution):
    check.raises(lambda: solution.kfold_assign(10, 1), ValueError)


@case(check_type="edge")
def k_above_n_raises(solution):
    check.raises(lambda: solution.kfold_assign(5, 6), ValueError)


@case(check_type="edge")
def a_float_k_raises(solution):
    check.raises(lambda: solution.kfold_assign(10, 2.5), ValueError)
