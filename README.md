# Rubik's Cube solver

[![Bounty](https://make.fun/badge/rubiks-cube-solver-01-run-20261206.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206)
[![Rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/yuhuanhuanuu/rubiks-cube-solver-6-dec-2026/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206)
[![Reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/yuhuanhuanuu/rubiks-cube-solver-6-dec-2026/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206)

A deterministic two-phase solver built for the make.fun "Build the best Rubik's Cube solver, 6 December 2026" bounty ($150). It solves 10 cubes within 60 seconds and produces byte-for-byte identical output across runs. Its practice score is 672,557 with an average of 19.6 moves.

Run with Node 22:

```sh
MAKEFUN_INPUT_DIR=practice/input MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Practice results

| Cube | Moves |
| --- | ---: |
| i001 | 21 |
| i002 | 20 |
| i003 | 20 |
| i004 | 20 |
| i005 | 19 |
| i006 | 19 |
| i007 | 21 |
| i008 | 18 |
| i009 | 20 |
| i010 | 18 |

Total practice score: **672,557**. Average: **19.6 moves**.
