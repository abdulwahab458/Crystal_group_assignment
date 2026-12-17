# Submission note — AI integration choices

## Why these two AI features

1. **Comment Quality Checker** targets the highest-leverage managerial failure mode in monthly reviews: vague praise that ignores a weak dimension. Feeding Gemini the three scores *with* the comment lets the model flag missing context and possible mismatches without rewriting scores or inventing incidents.

2. **Employee Growth Summary** turns sparse monthly history into readable coaching signals—trends, strengths, and next-month focus—while staying grounded in actual review rows and refusing to invent trends from a single data point.

Together they support both sides of the workflow: better written feedback going in, clearer developmental insight coming out.

## What I would improve with more time

- Stronger evaluation harness for AI outputs (golden fixtures for vague/mismatch cases)
- Distributed rate limiting and observability for Gemini latency/quota
- Manager-side review templates and calibration across the team
- Production identity (SSO) replacing shared demo credentials
- Deeper accessibility and offline-friendly error recovery in long forms
