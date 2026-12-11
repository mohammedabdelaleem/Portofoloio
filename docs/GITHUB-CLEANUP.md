# GitHub profile and repository review

## Findings (HEAD of each default branch, checked from shallow clones)
| Repo | Tracked generated files (bin/obj/node_modules/.vs) | Where the size comes from |
|---|---|---|
| Wegoo | none tracked | committed user uploads and template/vendor assets; see `.gitignore` additions below |
| LapShop.MVC | none tracked (one `.drawio.bkp` backup file) | committed uploads, duplicate large JPGs, template assets |
| Vollo, CommitmentProg, Tickify | none tracked | uploads and template assets; `.gitignore` is minimal in Vollo/CommitmentProg |

So the "bin/obj" theory is not what the current tree shows. They may still exist in OLD history (that is what makes `.git` big); check with `git rev-list --objects --all | git cat-file --batch-check='%(objecttype) %(objectname) %(objectsize) %(rest)' | sort -k3 -n -r | head`.

## Safest cleanup procedure (nothing here was run)
1. Add/extend `.gitignore` (`bin/`, `obj/`, `.vs/`, `*.user`, `node_modules/`, `wwwroot/Uploads/` or the real upload folder, `*.bkp`).
2. Untrack without deleting local files: `git rm -r --cached <path>` then commit ("chore: stop tracking generated and uploaded files").
3. Only if the history itself is too heavy: back up a mirror clone, then use `git filter-repo` on a copy, and force-push ONLY after you approve it (it rewrites every commit hash). Not needed for a portfolio.

## Profile
- Bio: "Junior Full-Stack Developer | ASP.NET Core, EF Core, SQL Server, React + TypeScript | B.Sc. Computer Science, Zagazig University (2025)".
- Pin: Wegoo, Vollo-Booking-Management-System, LapShop.MVC, CommitmentProg.MVC, SurveyBasket, Tickify.
- Descriptions: reuse the one-line card descriptions from the portfolio. Replace generic ones such as "MVC Project".
- Add a README with screenshots, features, stack and run steps to each pinned repo (Wegoo and LapShop are empty).
- A profile README (repo `mohammedabdelaleem/mohammedabdelaleem` exists): short intro, stack, pinned projects, portfolio and LinkedIn links. No experience claims.
