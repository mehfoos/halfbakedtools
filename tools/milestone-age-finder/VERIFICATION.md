# Verification log

Every age the page shows was read from the owner's private copy of the body's page or booklet (file name and SHA-256
in `references.json`). The working table, with the place of every row in its source, and the independent check's
findings R1 to R25 are in the owner's plan doc (tabs "Pilot working table" and "Independent check of the pilot").

| Item | Status | Checked against | Date |
|---|---|---|---|
| Sitting, crawling, standing, walking: first pass | Done | Full text of 26 owner's copies (15 new, 11 already saved for the Parenting Advice Finder). Singapore's checklist pages were read as images, since their rows are pictures. The Danish, Uruguayan and New Zealand books were searched by keyword, with the cited pages and their neighbours read | 6 Dec 2026 |
| Independent check of the first pass | Done, separate session | 26 copies downloaded again; every SHA-256 and size matched. Every age in the table matched its copy: no wrong number. 25 findings (R1 to R25) on labels, missed lines and seek-advice lines | 6 Dec 2026 |
| Changes from the check (R1 to R25) | Applied; not re-checked | CDC relabelled "checklist age" with its general seek-advice line; Singapore's and Canada's general lines added; UNICEF's seek-advice lines left out and its pages linked (owner confirmed); HSE "average"; Canada "most can at this age"; Germany "all by"; NJi sitting not comparable; France "as quoted from the child health record"; NHS line worded "if you are worried"; missed lines added; seven bodies, not six, say some children skip crawling | 6 Dec 2026 |
| Rows in `web/milestones.ts` | Numbers checked by script; wording not re-checked | Every number in every row's age, description and seek-advice line was looked for in that milestone's section of the checked working table: all found. The short descriptions were written from the table, not read against the copies again | 6 Dec 2026 |
| Statements on the methods page about where bodies' ages come from | Done, same session | Searched in the copies: CDC key points page (2019 literature review; "not developmental guidelines or standards"; not for screening or diagnosis), Singapore booklet (90% of Singapore children), AAP pages (2019 book), Canada (corrected age; *Well Beings*, 3rd edition), BIÖG (three sources; infographic "nur grobe Anhaltspunkte"), NJi (five sources), Danish book printed p. 107 (corrected age), HSE ("most children should", on all three pages). Singapore's Denver footnote is inside a picture and rests on the first pass and the check | 6 Dec 2026 |
| `hpb_parent-hub-child-health-booklet.html` | Not checked | 11.4 MB, over the size that can be downloaded for checking. Its checksum is the one computed in the browser when it was saved. It only introduces the booklet; nothing is taken from it | – |
| Independence of UNICEF's lists from CDC's | Not settled | The copies cannot show it (same age steps and areas, similar wording, some items placed differently). The tool does not count bodies. Needs an archived CDC 1 year checklist from before February 2022 | – |
| Translations (Danish, Dutch, French, German, Spanish, Swedish) | Not checked by a native speaker | The sessions' own reading | – |
| Licences of the sources | Not yet checked, except where a reference states one | No source text or image is reproduced; rows are this site's descriptions | – |
