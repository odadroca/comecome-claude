# ComeCome — Incident Response Plan

> How ComeCome handles a security breach, a critical/data-loss bug, or a child-safety failure. ComeCome is
> **self-hosted**: under GDPR **each operator is the data controller for their own instance's data**, so this
> plan has two parts — one for the **project/maintainer**, one for **self-hosters**. Rollback + backup
> mechanics live in [RELEASE.md](RELEASE.md) §4 and [DEPLOYMENT.md](DEPLOYMENT.md) §4; inbound vulnerability
> reports are handled in [SECURITY.md](../SECURITY.md). This plan governs classification, disclosure,
> communication, and review on top of those.

## 0. Roles & who is the controller
- **Maintainer / project:** responsible for the CODE — triaging vulnerabilities, shipping fixes, and
  issuing advisories to self-hosters. Also the **data controller for the maintainer's own instance** (real
  family data), so the full breach procedure below applies to that instance.
- **Self-hoster (each operator):** the **data controller** for the data on THEIR instance. A breach of a
  self-hoster's instance is **theirs to assess and disclose** — the maintainer cannot and does not notify
  anyone on their behalf. §5 is written for you.

## 1. Severity levels
| Level | Definition | Clock |
|---|---|---|
| **SEV1** | Confirmed **breach/exposure of special-category data** (children's health) · **irreversible data loss/corruption** · **safeguarding-signal failure** (A4 distress detection broken, or a child's self-reported distress not surfaced to their guardian). | Incident clock starts immediately; a SEV1 **personal-data breach — including data loss/corruption (Art 4(12))** — triggers the **GDPR** risk assessment and, where notification is required, the **72-hour** clock for the controller. |
| **SEV2** | **Availability / auth / integrity** broken with **no data exposure** — app down, login broken, PIN brute-force throttle bypassed, CSRF/session regression, a migration fails but data is intact. | Fix promptly; no disclosure clock. |
| **SEV3** | **Minor / cosmetic / single-user**, no safety or data impact. | Normal backlog. |

> A **safeguarding-signal failure is SEV1** by deliberate choice — in a children's-health app a child's
> distress going unseen is treated as gravely as a data breach.

## 2. Response flow (every incident)
1. **Detect & triage** — from a user/self-hoster report, a [SECURITY.md](../SECURITY.md) vulnerability report, or your own observation.
2. **Classify severity** (§1).
3. **Contain** — stop the bleeding. Roll back per [RELEASE.md](RELEASE.md) §4 if a bad release is implicated; for SEV1 **data loss/corruption, restore from the pre-incident backup** ([DEPLOYMENT.md](DEPLOYMENT.md) §4). For a suspected active breach, take the instance offline before further steps.
4. **Assess data impact** — what data, whose, how many records; note whether special-category data (children's health) is involved.
5. **Disclose if required** — a SEV1 **breach — including data loss or corruption** (GDPR Art 4(12), not only exposure) — enters the §4 risk assessment / 72h notification decision. Safeguarding failures: also §3.
6. **Communicate** — §6.
7. **Resolve & release** — ship the fix ([RELEASE.md](RELEASE.md)); issue an advisory ([SECURITY.md](../SECURITY.md)) for security issues.
8. **Post-incident review** — §7.

## 3. Safeguarding-signal failure (SEV1)
If the A4 distress-detection path is broken or a child's flagged distress was not surfaced to their guardian:
- Treat as SEV1: fix with top priority and verify the detection + surfacing path end-to-end.
- Assess whether any child's distress went unseen during the window; a self-hoster should consider whether a guardian needs to be informed (a child-safety judgement, not a data-breach notification).
- Record the gap in the post-incident review (§7).

## 4. Breach disclosure (SEV1 breach) — GDPR
> **The controller runs this** (maintainer for the maintainer's instance; each self-hoster for theirs).
> Wording marked `[A2: …]` awaits counsel review (parked) — the procedure + template ship now; fill the
> blanks before a real disclosure.

**A "personal-data breach" (GDPR Art 4(12)) covers destruction, loss, and alteration — not only unauthorised disclosure/access.** So a SEV1 **data-loss or corruption** incident (even with no evidence of exposure) still enters this procedure — the assessment may conclude "no notification needed," but it is **not skipped**.

- **Assess risk to individuals.** If the breach is unlikely to risk individuals' rights and freedoms, document why; you may not need to notify. Otherwise:
- **Notify the supervisory authority within 72 hours** of becoming aware — `[A2: supervisory authority — e.g. Portugal's CNPD for the maintainer's instance; each self-hoster's own DPA]`.
- **Notify affected guardians without undue delay** where the risk to them is high.
- **Controller identity for notifications:** `[A2: data-controller identity + contact]`.
- **Lawful-basis / disclosure statements:** `[A2: counsel-reviewed wording]`.

### 4.1 Breach-notification template (skeleton — pt/en, pending A2)
> Fill and adapt; keep a copy of each notification sent.

**EN** — What happened & when we became aware · Categories + approximate number of data subjects affected · Categories + approximate number of records affected · Likely consequences · Measures taken/proposed · Contact point: `[A2: DPO/contact]`

**PT** — O que aconteceu e quando tomámos conhecimento · Categorias e número aproximado de titulares afetados · Categorias e número aproximado de registos afetados · Consequências prováveis · Medidas tomadas/propostas · Ponto de contacto: `[A2: EPD/contacto]`

## 5. Self-hoster incident guide
**You are the data controller for your instance.** If your ComeCome instance is breached or loses data:
1. **Contain** — take the instance offline; if a bad update is implicated, roll back ([RELEASE.md](RELEASE.md) §4) and restore your backup ([DEPLOYMENT.md](DEPLOYMENT.md) §4).
2. **Classify** (§1) and **assess data impact** (§2 step 4).
3. If special-category data was **exposed, lost, corrupted, or altered** — all are personal-data breaches under **GDPR Art 4(12)**, not only exposure — **you** run the §4 risk assessment / notification decision with **your** supervisory authority; the project cannot do this for you. Adapt the §4.1 template.
4. If the cause looks like a flaw in ComeCome itself, **report it via [SECURITY.md](../SECURITY.md)** so a fix + advisory can protect other operators.

## 6. Communications
- **Security issues → GitHub Security Advisories** (per [SECURITY.md](../SECURITY.md)); **fixes → GitHub Releases + CHANGELOG**.
- **Project announcement channel for non-security critical notices:** `[A30/A9: project announcement channel — TBD]` (finalized with community scaffolding A30 / feedback channel A9).
- **Self-hosters → their own users:** adapt this guardian notice —
  > *"We're contacting you about a [security/technical] incident affecting [instance]. [What happened, in plain language.] [What data may be affected.] [What we've done.] [What you should do, if anything.] Contact: [operator contact]."*

## 7. Post-incident review (SEV1 / SEV2)
Within a few days of resolution, write a short review: timeline (detection → containment → resolution) ·
severity + data impact · root cause · fix + release reference · **prevention / follow-ups** (tests, guards,
process).

## 8. Cross-references
[SECURITY.md](../SECURITY.md) (report a vulnerability) · [RELEASE.md](RELEASE.md) §4 (rollback) ·
[DEPLOYMENT.md](DEPLOYMENT.md) §4 (backup/restore) · [PRIVACY.md](../PRIVACY.md) (data inventory + rights) ·
A4 safeguarding (distress escalation).
