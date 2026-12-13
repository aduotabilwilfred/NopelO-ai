## Approach: push the prediction further in the direction the prompt points

A diffusion model can predict the noise twice for the same image: once with no condition (`eps_uncond`) and once given the prompt or label (`eps_cond`). The difference between them is the direction the condition adds. Guidance moves along that direction by a factor `w`:

```
return eps_uncond + w * (eps_cond - eps_uncond)
```

## Check it on the example

With `eps_uncond = 1`, `eps_cond = 3` and `w = 4`: the difference is 2, scaled to 8, added to 1 gives 9.

## What w does

At `w = 0` you get the unconditional prediction, ignoring the prompt. At `w = 1` you get exactly the conditional one. Above 1 you exaggerate the prompt's effect: images follow the prompt more closely but become less varied. Values around 5 to 8 are common in image models.

## Details that are tested

The arrays can have any shape, as long as they match and are not empty. `w` must be a finite number that is not negative. Raise `ValueError` otherwise. Return a new array; do not change the inputs.

## Common mistakes

Writing `w * eps_cond + (1 - w) * eps_uncond` is fine algebraically, but easy to get a sign wrong; the "start plus scaled difference" form is clearer. Another mistake is applying `w` to the whole conditional prediction instead of to the difference.
