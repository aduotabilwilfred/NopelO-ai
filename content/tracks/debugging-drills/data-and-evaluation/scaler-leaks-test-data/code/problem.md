`standardise_split(train, test)` standardises each feature (column) and returns `(train_scaled, test_scaled)`.

Use the mean and standard deviation (`np.std`, population) of the **training** rows for both arrays. A column whose training standard deviation is 0 is only centred (divide by 1). Fix the version below, which fits the statistics on train and test together.
