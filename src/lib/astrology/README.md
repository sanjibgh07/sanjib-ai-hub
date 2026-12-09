# Vedic Samay domain layer

The web application separates user-facing workflows from calculation engines.

- `domain.ts` defines the stable contracts for profiles, life events, charts, rectification, and Prashna.
- `numerology.ts` contains deterministic date/name numerology and Lo Shu grid calculation.
- `muhurat.ts` holds the personal rule-set v1 for Muhurat Finder and Pancha Pakshi.

Planetary, KP, dasha, Panchang, and Muhurat calculations must be implemented behind `AstrologyEngine` and covered with golden test vectors before being presented as predictions.
