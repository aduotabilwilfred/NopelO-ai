import numpy as np
from nopelo_testing import case, check


@case()
def weights_follow_precision(solution):
    check.value(solution.serving_memory_gb(7, 2, 32, 8, 128, 0, 0)[0], 14.0)
    check.value(solution.serving_memory_gb(7, 1, 32, 8, 128, 0, 0)[0], 7.0)
    check.value(solution.serving_memory_gb(7, 0.5, 32, 8, 128, 0, 0)[0], 3.5)


@case()
def kv_counts_both_keys_and_values(solution):
    check.value(solution.serving_memory_gb(1, 2, 1, 1, 1, 1, 1, 1)[1], 2e-9)


@case()
def kv_is_linear_in_batch_and_length(solution):
    a = solution.serving_memory_gb(7, 2, 32, 8, 128, 1000, 1)[1]
    check.value(solution.serving_memory_gb(7, 2, 32, 8, 128, 1000, 5)[1], 5 * a)
    check.value(solution.serving_memory_gb(7, 2, 32, 8, 128, 3000, 1)[1], 3 * a)


@case()
def kv_uses_the_cache_precision(solution):
    full = solution.serving_memory_gb(7, 2, 32, 8, 128, 2048, 4, 2)[1]
    half = solution.serving_memory_gb(7, 2, 32, 8, 128, 2048, 4, 1)[1]
    check.value(half, full / 2)


@case()
def a_long_context_can_beat_the_weights(solution):
    w, kv = solution.serving_memory_gb(7, 2, 32, 8, 128, 32768, 8)
    check.value(bool(kv > w), True)


@case()
def returns_floats_in_gb(solution):
    w, kv = solution.serving_memory_gb(70, 2, 80, 8, 128, 4096, 1)
    check.value([w, kv], [140.0, 2 * 80 * 8 * 128 * 4096 * 2 / 1e9])


@case(check_type="edge")
def an_empty_cache_is_zero(solution):
    check.value(solution.serving_memory_gb(7, 2, 32, 8, 128, 0, 16)[1], 0.0)
    check.value(solution.serving_memory_gb(7, 2, 32, 8, 128, 4096, 0)[1], 0.0)


@case(check_type="edge")
def zero_layers_raise(solution):
    check.raises(lambda: solution.serving_memory_gb(7, 2, 0, 8, 128, 10, 1), ValueError)


@case(check_type="edge")
def negative_batch_raises(solution):
    check.raises(lambda: solution.serving_memory_gb(7, 2, 32, 8, 128, 10, -1), ValueError)
