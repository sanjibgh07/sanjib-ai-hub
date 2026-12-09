---
title: "Vāstu  - Āyādi: The Arithmetic Behind the Six-Fold Test"
source: https://vedajyoti.org/ayadi-the-arithmetic-behind-the-six-fold-test/
date: 2026-09-12T09:00:00.000Z
---

[↑ Back to top](#top)

# Vāstu - Āyādi: The Arithmetic Behind the Six-Fold Test

Updated 4 Dec 20261,185 words · 6 min[Vaastu Basic](/tag/vaastu-basic/)

[The Number Hidden in Your Walls](/the-number-hidden-in-your-walls-the-six-fold-dimensional-test/) describes what the six-fold dimensional test is for: a building can be flawlessly arranged and still fail on its size alone. This article is about the arithmetic underneath it — what the operations actually are, where the texts disagree about their inputs, and two places where a printed operator appears to be wrong.

![](/content/images/2026/09/article4.jpg?w=800)

१

## It is modular arithmetic, and only that

Every operator in the āyādi has the identical shape. Multiply the dimension by a small constant, divide by a modulus, keep the remainder. In modern notation, (k × d) mod m. There is nothing else in it.

What makes it more than an exercise is the choice of moduli. They are the counts of real cycles — seven weekdays, twenty-seven asterisms, thirty lunar days, along with twelve, ten and eight. The system is projecting a single linear dimension onto a set of calendrical and categorical rings at once, and reading off where it lands on each.

That is a genuinely elegant construction, and it is worth being clear that it is not numerology in the modern dismissive sense. It is a deterministic function from a measurement to a set of categories. Whether those categories mean what the tradition says they mean is a separate question, and the arithmetic has no opinion on it.

२

## The recensions do not agree on the inputs

This matters more than it sounds, because two practitioners running "the six-fold test" on the same house can be running different functions.

Mānasāra applies the operators to length, breadth and circumference separately:

 QuantityOperator
 
 Āya(length × 8) mod 12
 Nakṣatra(length × 8) mod 27
 Vyaya(breadth × 9) mod 10
 Yoni(breadth × 3) mod 8
 Vāra(circumference × 9) mod 7
 Tithi(circumference × 9) mod 30
 

Mayamata applies every operator to the single quantity (length + width). Bhavan Bhāskar runs a six-fold reckoning on the product, calling it the pada. Vāsturatnākara runs a nine-fold reckoning on the piṇḍa.

Four texts, four different inputs. The operators are recognisably the same family; what they are applied to is not. Any calculator, and any reading, should declare which recension it follows. Two results that disagree may not be a disagreement about the house at all.

३

## Zero is the top of the ring, not nothing

This is the one implementation trap, and it is easy to fall into.

Both Bhavan Bhāskar's worked example and the Vāsturatnākara's read a remainder of zero as the divisor itself. Dhana of 0 is read as 12; Aṃśa of 0 is read as 9. A naive modulo returns 0 and silently drops the case.

The correct form is ((k × d − 1) mod m) + 1. Any implementation that uses (k × d) mod m is wrong for exactly one input in every m, and will look right the rest of the time — which is the worst kind of wrong.

४

## The decision rule

Once the numbers are out, the rule is a comparison, and the recensions agree on it even where they disagree on everything else: āya must exceed vyaya. Gain over loss. Mānasāra and Mayamata compute the two quantities differently and then do the same thing with them.

५

## Worked, and checked

Bhavan Bhāskar's own example: breadth 15 hāth, length 25 hāth, so the pada is 375.

 QuantityOperationRemainderRead as
 
 Dhana375 × 8 mod 12012
 Ṛṇa375 × 3 mod 855
 Āya375 × 9 mod 877 — Gaja, auspicious
 Nakṣatra375 × 8 mod 2733
 Vāra375 × 9 mod 711 — Sunday, fire risk
 Aṃśa375 × 6 mod 909
 

All six reproduce exactly. The book's verdict — everything auspicious except the weekday — follows from its own arithmetic.

६

## Two operators that do not reproduce

The Vāsturatnākara's nine-fold reckoning is a different matter. Running its printed operators against its own printed answers, for a piṇḍa of 687:

 QuantityPrinted operatorComputedThe book's answer
 
 Āya×9 mod 877 ✔
 Vāra×6 mod 762 ✘
 Aṃśa×6 mod 6—9 ✘
 Dravya×8 mod 121212 ✔
 Ṛṇa×3 mod 855 ✔
 Nakṣatra×8 mod 271515 ✔
 Tithi×8 mod 1566 ✔
 Yoga×4 mod 272121 ✔
 Āyu×8 mod 1209696 ✔
 

Seven of nine reproduce. Two do not — and the Aṃśa operator as printed is not merely wrong, it is degenerate: ×6 mod 6 is identically zero for every possible input, which cannot be anybody's rule.

Two single-digit changes repair both

 
- Vāra: multiplier 6 → 9. Then 687 × 9 mod 7 = 2, the book's own answer.
 
- Aṃśa: divisor 6 → 9. Then 687 × 6 mod 9 = 0, read as 9, the book's own answer.

With those two changes all nine reproduce exactly. And the corrections are independently corroborated: Bhavan Bhāskar's six-fold list, from a different text and a different lineage, gives Vāra as ×9 mod 7 and Aṃśa as ×6 mod 9 — precisely the corrected forms.

This is a proposed correction, not a ratified one. It should be checked against the printed Sanskrit before anyone enters it anywhere as fact. The evidence that it is a transmission error rather than a genuine variant is strong — the corrected operators reproduce the source's own answers, and the uncorrected one is mathematically impossible — but strong evidence is not the same as a manuscript.

७

## And a third, found while checking

The same source lists a set of regularities so the practitioner can internalise the table rather than consult it. One of them states that for the four auspicious āyas 1, 3, 5, 7, the ṛṇa runs 2, 1, 7, 5.

Computed across the full range, with the operators as corrected above, it runs 3, 1, 7, 5. The last three agree. The first does not: an āya of 1 forces a ṛṇa of 3, and no input produces 2.

Also recorded as a proposed correction, and also unratified. Three suspect digits in one neighbourhood of one text is a pattern worth someone's attention at the manuscript rather than a reason to lose confidence in the system — the rest of it reproduces to the digit.

Every figure in this article was recomputed with exact integer arithmetic, using the zero-as-modulus convention throughout, and is reported with the operation that produced it.

८

## Text references

- The operatorsVāsturatnākara §5.4 (from the Muhūrta-cintāmaṇi).

- The worked examplesBhavan Bhāskar (pada 375); Vāsturatnākara (piṇḍa 687).

- All figures in this essay were recomputed independently (Dec 2026). The printed Vāra (×6 mod 7) and Aṃśa (×6 mod 6) operators do fail on the book's example, as the essay says, and the proposed ×9 mod 7 and ×6 mod 9 reproduce the book's 2 and 9.

Measure and Number in Vāstu is a five-part series in the VedaJyoti
library. Our daily tools — live panchang, muhurat and chart work — are in
Vedic Samay, free on [the App Store](https://apps.apple.com/au/app/vedic-samay/id6759082693?ct=vastu_measure) and on [Google Play](https://play.google.com/store/apps/details?id=com.occultsanctum.myday&utm_source=occultsanctum&utm_medium=article&utm_campaign=vastu_measure).

Continue in Measure and Number in Vāstu — 5 entries

[← Previous · Entry 3 Vāstu - The Unit Ladder, and the Two Joints in It](/the-unit-ladder-and-its-two-joints/)[Next · Entry 5 → Vāstu - The Piṇḍa Is a Diophantine Equation](/the-pinda-is-a-diophantine-equation/)

Run it on your own plan

Upload a floor plan and get a room-by-room report.

[Open the tools ↗](https://myday.vedajyoti.org/)

The other topics

Also here
