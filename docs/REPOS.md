# Repo usage map (from the owner's PDF + the few extra tools needed)

Honest rule: a repo is used only where it makes the project better, safer or faster. Using everything would make the site slow and less secure.

## USED
| Repo | Where |
|---|---|
| nextlevelbuilder/ui-ux-pro-max-skill, Leonxlnx/taste-skill, Nutlope/hallmark, VoltAgent/awesome-design-md | Design guidance for all UI (website and dashboard) |
| anthropics/skills (frontend-design), addyosmani/agent-skills, mattpocock/skills | Engineering, UI and review practices for the agent |
| supabase/supabase | Database, auth, realtime, RLS |
| vercel/next-forge, nextify-limited/saasfly | Reference only for folder structure and conventions (no copying of code) |
| trufflesecurity/trufflehog | Secret scan: pre-commit and CI |
| github/codeql | Code scanning in CI |
| zaproxy/zaproxy | Baseline scan of preview and live site |
| projectdiscovery/nuclei + nuclei-templates | Scan of own live domain after deploy |
| OWASP/CheatSheetSeries, shieldfy/API-Security-Checklist | Checklists for auth, sessions, CSP, API routes |
| infisical/infisical | Optional secrets manager |
| inngest/inngest | Background jobs (Phase 11), or Supabase pg_cron |
| blender/blender | Optional: make custom 3D assets, export glTF |
| theatre-js/theatre | Optional: author 3D animations |
| puckeditor/puck | Optional: let the owner edit page text later |

## OPTIONAL LATER
| Repo | Why later |
|---|---|
| n8n-io/n8n, activepieces/activepieces | Extra automations. Need their own server. |
| counterscale/counterscale, plausible/analytics | Alternative analytics (own tracking is already included) |
| frappe/crm | Only if the company outgrows the built-in leads dashboard |
| cal.com | Book-a-call page, if wanted |
| qdrant, R2R, docling, markitdown, assistant-ui | Only if an AI chatbot is added later |
| papermark/papermark | Sharing brochures with tracking |

## NOT USED (and why)
- **Offensive security tools** (metasploit, sqlmap, bettercap, routersploit, nishang, hackingtool, fsociety, wifiphisher, gophish, aircrack-ng, esp8266_deauther, xray, XSStrike, Sn1per) and **OSINT tools**: no use in building this site. Not to be run on anyone else's systems.
- **Server, cloud and endpoint security** (wazuh, osquery, prowler, kubescape, lynis, sigma): the site has no own servers or cloud account to audit.
- **Reverse engineering and mobile** (jadx, frida, radare2, MobSF, scrcpy, mvt): not relevant.
- **Practice targets** (juice-shop, DVWA, WebGoat, dvna): intentionally vulnerable. Never deploy. Good for team training only.
- **Claude Code add-ons** (superpowers, caveman, claude-mem, context-mode, codebase-memory-mcp, claude-task-master): built for Claude Code, not for Antigravity. `brain.md` does the memory job here.
- **Other coding agents** (OpenHands, aider, cline, roo, continue): Antigravity is the agent.
- **Alternative backends** (pocketbase, nhost, instant): Supabase chosen; PocketBase needs its own server.
- **Scraping, trading, video, voice, game, learning lists**: not part of this project.

## Not in the PDF but needed
three, react-three-fiber, drei, gsap, lenis, framer-motion, next-intl, shadcn/ui, recharts, tanstack table, zod, vitest, playwright, upstash ratelimit. All free and open source.
