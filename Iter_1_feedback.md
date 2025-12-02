This document identifys issues with the application, and details how the fix should look.

1. Cost of images are fixed

- The cost of thermal and non-thermal images are hardcoded. These need to be changable, but only a specific way, which is as follows.
- The cost of the package needs to be a parameter, as well as how many images are contained in that package. And the cost per image needs to be based on that parameter.
- Remove seperate cost for thermal images. Loop it in to the same price as non-thermal

2. Estimated frequency needs to be more flexible

- User needs to be able to define 2 variables, User needs to be able to select days the week (monday through friday), and then, select if this schedule happens every week, every other week, once a month.
