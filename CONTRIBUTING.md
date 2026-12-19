# Contributing to DentHub

Each member owns one subsystem and commits their own work from their own GitHub account.

| Member | Subsystem | Branch |
|---|---|---|
| Mariam Ahmed Mansour Abdullah | SS-03 Appointment Management | `mariam` |
| Rodina Mahmoud Adel Ghanem | SS-01 User Management, LF-22.1 payments | `rodina` |
| Haneen Wael Abdelhamed | SS-04 Patient Case Management | `haneen` |
| Adham Ahmed Abdelaliem | SS-06 Clinical Reports, HF-06 dental images | `adham` |
| Manar Samir Mohamed Rezk | SS-05 Treatment Progress, SS-09 claim detection | `manar` |
| Omar Ahmed Othman Ahmed Hassan | SS-07 Student Performance, SS-09 review, HF-21, HF-24 | `omar` |

## Workflow (GitHub website only)

Every member has a branch in this repository (table above). It already contains the latest `main`.

1. Accept the collaborator invitation from **mariam123ahmed** (GitHub e-mail or https://github.com/notifications).
2. Open https://github.com/mariam123ahmed/DentHub, switch the branch selector to **your** branch.
3. **Add file → Upload files**, drop the folders of your change (they keep their paths), write the commit message and choose **Commit directly to the `<your-branch>` branch**.
4. Click **Compare & pull request** (base `main`, compare your branch) and create the pull request. Do not merge it yourself.

Without collaborator access, fork the repository, create your branch in the fork, upload there and open the pull request from the fork.

Pull requests are merged in this order, because later changes build on earlier ones:
Mariam → Rodina → Haneen (step 1) → Adham → Haneen (step 2) → Manar → Omar.

## Before opening a pull request

```bash
npm install
npx tsc --noEmit      # no type errors
npm test              # all unit tests pass
npm run build         # production build succeeds
```

Never commit `.env`, `.env.local`, passwords, tokens or database URLs. Only `.env.example` is tracked.
