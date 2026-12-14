## Approach: walk the requests and close batches one at a time

Start a batch at the next request and set its deadline once: `t0 + max_wait`. Keep adding requests while the batch is not full and the next arrival is before the deadline.

```
deadline = a[i] + max_wait
j = i
while j < n and j - i < max_batch and a[j] < deadline:
    j += 1
close = a[j-1] if j - i == max_batch else deadline
waits[i:j] = close - a[i:j]
```

## Check it on the example

Arrivals 0, 1, 2 fill a batch of 3 and close at 2, so the waits are 2, 1, 0. The requests at 10 and 11 time out at 15, so they wait 5 and 4.

## Details that are tested

An arrival exactly at the deadline is too late, so it starts a new batch. A full batch closes at its last arrival, not at the deadline. Empty input gives two empty arrays. Unsorted arrivals or bad limits raise `ValueError`.

## Common mistakes

Closing every batch at its deadline. Extending the deadline with each new request. Using `<=` for the deadline. Ignoring `max_batch`.
