# AToure Management & Consulting — working notes

## Writing copy

**Never use hyphens or dashes in anything written for AToure.** No em dashes,
no en dashes, no hyphenated compounds. This covers social captions, page copy,
headings and body text. Restructure the sentence instead: a full stop, a comma,
or a colon will nearly always do the job. This applies to everything generated
for the client, not just captions.

Other house habits, taken from copy the client wrote themselves:

- Short declarative fragments in the capability lists. "Local creator
  collaborations. Deep access to the fitness community." No verbs needed.
- The numbers get stated plainly, then undercut. The client's own line is
  "But the numbers never tell the full story," followed by the human result.
- Every tour caption closes with "This is what AToure was built for."

## How AToure describes itself

AToure is not an agency. Never call it one, in any language, in any document.
It is a management and consulting company: it builds the project and runs it
on the ground as the operator, rather than selling a campaign and handing the
delivery to someone else. "Agence" is out in French copy too. The one place
the word survives is the contractual term "agency fee" in the Mauritius
documents, which is a fee name and not a description of the company.

Baba Toure is Director, not founder.

## Africa Tour caption format

One post per country, in tour order: Ghana, Cameroon, Nigeria, Benin, Rwanda.
Chapter 1 carries the series opener; later chapters drop it.

```
Chapter N: Country. [flag]

[Scene. Something physical and specific from that leg.]

[What AToure delivered, as short fragments.]

[Views figure] But the numbers never tell the full story. [The human result.]

This is what AToure was built for.

@ashtonhall Africa Tour '26 | Managed by AToure Management & Consulting

#AfricaTour #Country #City #AshtonHall #ashtonsmall
```

Only tag creators who were actually on that leg. @indian_ashtonhall joined in
Nigeria, not Cameroon. Ashton Small was on the Ghana, Cameroon and Rwanda legs.

## Figures

Do not publish a view count that has not been supplied or verified. Several
figures on the case study page are inferred from partial screenshots and are
lower than the real totals. Ask rather than estimate.

Reach and impressions are modelled, not reported: Instagram stopped exposing a
separate impressions metric for Reels in 2024. Label them estimated wherever
they appear publicly. Reach is always lower than views, because views count
replays and reach counts unique accounts.

## The tour, for reference

Five countries, five cities. Ghana (Accra), Cameroon (Douala), Nigeria (Lagos),
Benin (Cotonou), Rwanda (Kigali). Douala was the only Cameroonian market, so
Yaounde does not belong in any market list.

## Company name

The name is always "AToure Management & Consulting", in every language. Never
translate it: not "Conseil" in French, not "Consultoría" in Spanish, and so on.

## French pages

The French site lives in `/fr/` and is generated, not hand edited. After
changing any English page or a string in `lang.js`, rebuild it from the repo
root with `node tools/build-fr.js` (needs `npm install jsdom` once). Add the
French for any new copy to `lang.js` first; the script lists sentences the
dictionary does not cover yet. New pages need a French title and description
added to the `PAGES` list at the top of the script.
