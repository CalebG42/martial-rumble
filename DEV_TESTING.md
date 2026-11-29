# Martial RUMBLE - developer / tester guide

## 1. Owner setup (once, on Render)
1. Open your service on render.com -> **Environment** -> **Add environment variable**.
2. Name: `DEV_KEYS`  Value: one entry per person, `name:key`, separated by commas, for example:
   `caleb:Xk29-dragon-4471,sam:Qm81-ninja-9023,lee:Zt55-robot-1288`
   - Each key must be **at least 8 characters**. Use long random ones. Never put keys on GitHub or in chat groups that others can read.
   - Optional: `DEV_TTL_H` = hours a sign-in lasts (default 12).
3. Save. Render restarts the server (about a minute).
4. **To remove a partner:** delete their `name:key` entry and save. Their sign-in stops working at once; everyone else is unaffected.
5. **To close developer mode completely (release):** delete `DEV_KEYS`. Nothing about it exists any more for players.

## 2. Tester sign-in (each partner)
1. Open the game (website or APK). On the home screen **tap the big MARTIAL RUMBLE title 7 times quickly**.
2. Type **your own key**, tap **Unlock**. A gold **DEV - yourname** badge appears bottom-left.
3. The sign-in is remembered on that phone for 12 hours (it survives closing the app and server restarts).
4. **Characters** screen: every hero is selectable, locked ones are marked DEV TEST. Your real unlocks, XP and coins are never changed, and test matches earn nothing.

## 3. In a match: the **Dev** button (top centre)
| Button | What it does |
|---|---|
| My hero > | switch your own hero (online: takes effect next round) |
| Slot / Slot hero > | pick an opponent slot, change that CPU's hero (host only online) |
| Heal | refill everyone's health |
| Restart | restart the round/match |
| Dummy | freeze the chosen opponent (cycles still / guarding / fights back in Training) |
| Reset cooldowns | special and dash ready again |
| God | you cannot be hurt, stunned or ringed out (your slot only) |

Best way to test one hero: **Modes -> Training** (dummy, damage readout, fast cooldowns, no hazards).
Best way to test online: one partner hosts a room, others join; the host can change the arena and mode.

## 4. What to check for EVERY hero (17 heroes + the Dragon King boss, select it with the Dev hero buttons)
- Movement feels right, speed matches the card; guard blocks; dash dodges.
- Light chain: names, speed, the finisher knocks back; combo counter and cap at 8.
- Heavy attack: wind-up, damage, can be dodged/interrupted.
- Special: works, cooldown honoured (cannot be spammed), clear visual and sound.
- Animations: attack poses, hit flash, knockout, nothing frozen or stuck.
- Health and damage numbers look sensible; the hero is not unbeatable or useless.
- Sounds: hits, special, nothing missing, volume ok.
- New heroes: **Genzo** (aura slows him, light hits cannot stagger him), **Meso** (vanish, backstab from behind), **ABF-10** (plasma shots stop at crates, rockets), **Xion** (heals when not hit, 4-hit chain).

## 5. Multiplayer checks
- Two or more phones in one room see the same positions, hits, health, arena, hazards and projectiles.
- Everyone sees the same result screen; Rematch works for the host.
- Switch phone to airplane mode 10 s, back on: "Reconnected", fighter returns.
- Team 2v2: teammates never hurt each other.
- Try every arena (hazards: Sky Temple edge and wind, Cyber lightning, Rooftop vents, Fight Club shrinking ring).

## 6. Reporting a bug (copy this)
- Hero(es):  Arena:  Mode (FFA / Team / Training):
- Online or offline? Room code:
- What you did, what you expected, what happened (screenshot or screen recording helps)
- Phone model and Android version, website or APK
