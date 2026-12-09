---
title: "Two Weights, Twenty-Five Windows: The Arithmetic Behind a Pancha Pakshi Rating"
source: https://vedajyoti.org/pancha-pakshi-arithmetic/
date: 2026-09-02T10:24:42.570Z
---

[१Two activities, not one](#two-activities-not-one)[२The five weights](#the-five-weights)[३The rule](#the-rule)[४The full matrix](#the-full-matrix)[५The one adjustment](#the-one-adjustment)[६Why the relation matters more than you would guess](#why-the-relation-matters-more-than-you-would-guess)[७A worked window](#a-worked-window)[८A second scale, and an honest problem with it](#a-second-scale-and-an-honest-problem-with-it)[९Why any of this matters](#why-any-of-this-matters)[१०Where to go next](#where-to-go-next)[११Something to check the arithmetic against](#something-to-check-the-arithmetic-against)

[↑ Back to top](#top)

# Two Weights, Twenty-Five Windows: The Arithmetic Behind a Pancha Pakshi Rating

2 Sep 20261,761 words · 9 min[Pancha Pakshi](/tag/pancha-pakshi/)

Open any Pancha Pakshi table and every window carries a verdict. Excellent. Average. Worst. Very Good. The words vary between lineages; the fact that a verdict is attached does not.

Those verdicts are not opinions, and they are not a modern software gloss on an older system. They are arithmetic, and the arithmetic is small enough to do in your head once you have seen it.

![](/content/images/2026/08/pancha-pakshi-matrix.jpg?w=800)

This is the entry where the system stops being a set of tables to trust and becomes a calculation you can check.

१

## Two activities, not one

The first thing to get straight is that your bird is doing two things at once.

It holds a main activity for the whole of a yama, roughly two and a half hours. Inside that block it moves through a sub-activity that changes every few minutes as each of the five birds takes its turn.

Your strength in any given window is a function of both. Not the main activity alone, which is why two windows inside the same block can be worth wildly different amounts. Not the sub-activity alone, which is why the same sub-activity is worth different amounts in different blocks.

२

## The five weights

The classical sources rank the five activities and the ratios are clean:

ActivityWeightRuling1.0Eating0.8Walking0.6Sleeping0.4Dying0.2

An even ladder from one down to a fifth. Nothing exotic.

३

## The rule

Multiply the two.

Main activity weight × sub-activity weight = the raw strength of that window.

That is the whole of it. Ruling inside Ruling gives 1.0 × 1.0 = 1.00, the maximum the system can produce. Dying inside Dying gives 0.2 × 0.2 = 0.04, the minimum. Everything else falls between.

We tested this against 219 individual rows drawn from published tables. Every row, without a single exception, is exactly the product of its two weights. There is no fudge factor, no hidden adjustment, no table of special cases.

४

## The full matrix

Twenty-five combinations. Main activity down the side, sub-activity across the top.

Main ↓ / Sub →RulingEatingWalkingSleepingDyingRuling1.000.800.600.400.20Eating0.800.640.480.320.16Walking0.600.480.360.240.12Sleeping0.400.320.240.160.08Dying0.200.160.120.080.04

Print it. It is the whole system on one card.

Two things fall out of it that are worth saying aloud.

The diagonal is you. Within any yama, your own bird always takes the first sub-slot, and in that slot its sub-activity equals the main activity. So the five bolded cells down the diagonal are the only windows in the day that belong to your own bird. Every other cell is a window in which some other bird is acting, and your strength is being read through it.

The matrix is symmetric. Eating inside Ruling and Ruling inside Eating both come to 0.80. The system does not care which of the two is the larger container. That is a real structural fact and it surprises people who expect the main activity to dominate.

५

## The one adjustment

Raw strength is not the final verdict, because it does not yet account for whose window you are sitting in.

Every one of the four off-diagonal windows in a yama belongs to another bird, and that bird stands in one of two relations to yours. It is a friend or it is an enemy. There is no neutral. Which birds are your friends depends on the phase of the Moon, and flips between the waxing and waning halves.

The adjustment is a single step in either direction

- Your own bird (the diagonal): no adjustment.
- A friendly birdone step better.
- An enemy birdone step worse.

Scaling the raw strength to a ten-point ladder and applying that step gives the published verdicts exactly. We checked every distinct combination of strength and relation that appears in the source tables — twenty-five of them — and the model reproduces all twenty-five with no exceptions.

Raw strengthWith your own birdWith a friendWith an enemy1.00Very Good——0.80—Very GoodGood0.64Good——0.60—GoodAverage0.48—GoodAverage0.40—AverageAverage0.36Average——0.32—AverageBad0.24—AverageVery Bad0.20—AverageVery Bad0.16BadAverageVery Bad0.12—BadVery Bad0.08—BadVery Bad0.04Very Bad——

The dashes are not omissions. A raw strength of 1.00 can only ever occur on the diagonal, so it can only ever be your own bird. A strength of 0.80 can only occur off the diagonal, so it is always somebody else's window.

६

## Why the relation matters more than you would guess

Look at the 0.80 row. Same arithmetic, same two activities, and the verdict swings from Very Good to Good depending on which bird is holding the slot.

Now look further down. At 0.24 the swing is from Average all the way to Very Bad — three full bands on identical arithmetic.

This is the most practically useful thing in the entry. Two windows with the same number are not the same window, and a weaker window can outrank a stronger one. A window at 0.48 held by a friend comes out Good, while a stronger window at 0.60 held by an enemy comes out only Average. Further down the range the effect is starker still: 0.16 with a friend reads Average, while 0.24 with an enemy reads Very Bad.

If you are scanning a table for somewhere to put a difficult conversation, read the relation column before the number.

७

## A worked window

Suppose your bird is the Vulture, the Moon is waxing, and you are in a yama where the Vulture's main activity is Eating. Four minutes into the second sub-slot you find the Owl walking.

- Main activity, Eating: 0.8
- Sub-activity, Walking: 0.6
- Raw strength: 0.8 × 0.6 = 0.48
- In the waxing half, the Owl is a friend of the Vulture. One step better.
- Verdict: Good

Change one thing. Run the same window in the waning half, when the Owl becomes the Vulture's enemy. Identical arithmetic, 0.48 again, and the verdict drops to Average.

The window did not move. The Moon did.

८

## A second scale, and an honest problem with it

Not every lineage grades on five bands. The Pulippani-derived tables in circulation use seven — Excellent, Good, Fair, Average, Inadequate, Poor, Worst — and they add something the five-band tables do not have.

In those tables the raw strength is multiplied by a further figure that varies with the bird and with the segment. One published report gives the Crow 1.125 by day and 0.875 by night. Another gives the Vulture 0.844. Every cell in those reports is exactly that figure times the two activity weights, so the underlying multiplication is identical to the one above. There is simply a third number in front of it.

Where the two figures for a single bird are both available, they sum to exactly 2.000. That is one data point and we are not going to build anything on it.

Two things about that second scale we cannot resolve, and we would rather say so.

Nobody has told us where the multiplier comes from. Neither source explains how 1.125 or 0.844 is arrived at. They are simply present.

The seven bands are not reproducible. In one report a Ruling-Ruling window scoring 1.125 is graded Excellent, while a Ruling-Ruling window scoring 0.875 in the same report is graded only Fair. In another report a window scoring 0.844 is graded Excellent. No single threshold explains all three. Worse, the accompanying text states that the Ruling-Ruling combination produces an Excellent window twice a day, once by day and once by night — and the report's own night table contradicts it.

To be clear about what is and is not in dispute there: your bird does reach Ruling inside Ruling exactly twice in every twenty-four hours, once in each segment, and that follows from the structure of the day rather than from anyone's table. What is unresolved is only how that window gets labelled on the seven-band scale.

We are not saying the seven-band scale is wrong. We are saying that from the material we hold, we cannot derive it, and neither can anyone else working from the same material. The five-band scale we set out above is fully determined and we verified it on every row we had.

९

## Why any of this matters

Most of what is written about Pancha Pakshi asks you to accept a table. This entry asks you to check one.

The distinction is not academic. A system whose ratings can be recomputed by hand from two numbers is a system that can be audited, argued with, and corrected. A system whose ratings arrive as pronouncements cannot be. The Tamil material has the first kind of structure underneath it, and it is worth surfacing, because it is the strongest thing about the subject and it has been almost entirely buried.

१०

## Where to go next

You now have the bird, the two layers of the day, and the arithmetic that grades every window in it.

The obvious next question is a practical one. You already have Rāhu Kāla, Choghadiya and the planetary hora, and all of them will happily give you an opinion about three o'clock this afternoon. When they disagree with your Pancha Pakshi table, which one wins? The next entry answers that, and the answer is cleaner than you would expect.

११

## Something to check the arithmetic against

The argument of this entry is that a Pancha Pakshi rating is auditable — two weights multiplied, adjusted one step for friend or enemy, and nothing hidden. That argument is only worth something if you have a real table in front of you to run it against.

Navashi is our panchāng app. It carries your Pancha Pakshi reading built from your own sunrise and sunset, alongside the full daily reckoning — tithi, nakshatra, muhurats, choghadiya, and festivals across eight calendar traditions.

- iPhone and iPad — Navashi on the App Store
- Android — Navashi on Google Play

Then do the thing this entry is actually for. Take a window off the screen, find its main and sub activities, multiply the two weights from the matrix above, and apply the single step for friend or enemy. If the verdict you compute does not match the one you are shown, we would much rather hear about it than not.

Continue in Pancha Pakshi — 7 entries

[← Previous · Entry 3 Ruling Bird and Dying Bird: Why Your Best Pancha Pakshi Hour Can Still Be a Bad One](/pancha-pakshi-ruling-and-dying-bird/)[Next · Entry 5 → One Person, One Day: A Complete Pancha Pakshi Reading](/pancha-pakshi-one-day/)

Run it on your own chart

Samaya asks your chart the question directly.

[Open Samaya ↗](https://myday.vedajyoti.org/)

Also here

[One Person, One Day: A Complete Pancha Pakshi Reading](/pancha-pakshi-one-day/)[Two Good Windows and Twelve Bad Minutes: Pancha Pakshi in an Ordinary Day](/pancha-pakshi-ordinary-day/)[Reading Two Birds at Once: What a Pancha Pakshi Table Says About the Other Person in the Room](/pancha-pakshi-two-people/)[Ruling Bird and Dying Bird: Why Your Best Pancha Pakshi Hour Can Still Be a Bad One](/pancha-pakshi-ruling-and-dying-bird/)[Three Ways to Find Your Pancha Pakshi Bird, and What to Do When They Disagree](/pancha-pakshi-find-your-bird/)[Five Birds, Ten Yamas, Fifty Windows: An Introduction to Pancha Pakshi Shastra](/pancha-pakshi-introduction/)
