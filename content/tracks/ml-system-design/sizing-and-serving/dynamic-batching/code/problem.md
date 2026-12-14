Implement `batch_wait_stats(arrivals, max_batch, max_wait)`.

`arrivals` are sorted request times in seconds. Build batches from the front:

- A batch starts with the next unassigned request, at time `t0`.
- A later request joins it if the batch is not full and its arrival is **strictly before** `t0 + max_wait`.
- A batch closes at the arrival of its last request when it reaches `max_batch`, otherwise at `t0 + max_wait`.
- A request waits `close - arrival`.

Return `(sizes, waits)`: an integer array of batch sizes and a float array with each request's wait.

    batch_wait_stats([0, 1, 2, 10, 11], 3, 5)    # ([3, 2], [2, 1, 0, 5, 4])

## Constraints

- `max_batch >= 1` and `max_wait > 0`. `arrivals` must be a sorted 1-D array. Raise `ValueError` otherwise.
- An empty `arrivals` returns two empty arrays.
