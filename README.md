# HealthBoard — Customer Health Dashboard

A customer health dashboard for a Customer Success Manager: one view of a whole book of business — account health, revenue at risk, save plays for at-risk accounts, and QBR prep.

## Live demo

Try it here: https://ohbham.github.io/customer-health-dashboard/

The demo runs entirely in your browser with sample data. Nothing is uploaded anywhere.

## Why I built this

I work as a Customer Success Manager at Amazon Vendor Services, managing 20 vendor accounts and an $850M+ portfolio. A CSM's book lives or dies on knowing which accounts are drifting before they churn, and I kept doing that work in my head or across five spreadsheets. I built HealthBoard to give myself one view of health, risk, and QBR prep, so I always know how my book is doing and what to do next.

## What it does

- **Portfolio overview** — total accounts, portfolio value, average health, revenue at risk (contract value of red accounts), and accounts needing attention this week, plus a green/yellow/red health distribution.
- **Account list** — 20 sample vendor accounts, sortable by health, trend, contract value, renewal date, last touchpoint, or open cases. Search, filter by health band and risk flag, click any row for the detail view.
- **Transparent health scoring** — every account's score is computed from five weighted signals, and the breakdown is shown on the account so the math is inspectable. Edit any signal and watch the score update live.
- **Account detail** — score breakdown, key contacts, touchpoint timeline (with an add-a-touchpoint form), open risks with owner and due date, recommended next actions generated from the live signals, and contract/renewal info.
- **At-risk playbook** — every red and yellow account with its top risk and a step-by-step save play (adoption rescue, support backlog, champion rebuild, renewal save, billing recovery, re-engagement, health improvement). Check off steps as you complete them; progress is saved.
- **QBR prep** — one-click generated QBR brief per account: wins this quarter, health trend, risks, open asks, next steps, and renewal outlook. Copy as plain text or download as a .txt file. Export the full portfolio as CSV.

## How the health score is calculated

Score = weighted average of five signals (0–100 each):

| Signal | Weight | What it measures |
|---|---|---|
| Adoption (usage vs plan) | 30% | How much of the plan the account actually uses |
| Support health | 20% | Case volume and severity |
| Payment / onboarding health | 15% | Billing and onboarding status |
| Engagement | 20% | Logins, replies, meeting attendance |
| Touchpoint recency | 15% | Derived from days since last CSM touchpoint: 100 at 7 days or less, 80 at 14, 60 at 21, 40 at 30, 20 at 60, 0 beyond |

Bands: **Green 75+**, **Yellow 50–74**, **Red below 50**. Trend is the score vs last quarter.

## How to run it

No build step, no dependencies, no server needed.

1. Open `index.html` in any modern browser, or
2. Enable GitHub Pages on the repository and open the published URL.

All data stays in your browser (localStorage). Add, edit, or delete accounts freely — **Reset demo data** in the top bar restores the original 20 sample accounts.

## Screenshots

![HealthBoard overview](screenshots/healthboard-overview.png)

## Sample data

All accounts, companies, people, and numbers are invented sample data for demonstration. Nothing here is real customer or employer data.

## Tech

Plain HTML, CSS, and JavaScript. Zero dependencies, works offline.

## Note

Built with AI assistance (Muse) as a portfolio project.
