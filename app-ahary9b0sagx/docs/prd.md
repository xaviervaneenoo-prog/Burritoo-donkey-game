# Requirements Document

## 1. Application Overview
- **Application Name:** Burrito Blitz
- **Description:** A click-based casual game where the player throws burritos at a target enemy to deplete its health. Defeating the enemy rewards the player with in-game currency used to unlock upgraded burritos with improved visuals, distinct colors, trail effects, and special abilities. The enemy rides a small plane beneath its feet, giving a surfing-on-a-plane visual. Each level has a limited number of burritos the player can throw, adding a light resource management layer.

---

## 2. Page Structure & Core Features

### 2.1 Page Overview
```
Burrito Blitz
├── Main Menu Page
└── Game Page
    ├── Enemy Display Area
    ├── Throw Mechanic
    ├── HUD (Compact)
    ├── Currency & Upgrade Panel
    └── Victory / Defeat State
```

### 2.2 Main Menu Page
- Displays the game title and a Start button
- Clicking Start navigates to the Game Page

### 2.3 Game Page

#### Enemy Display Area
- Renders a large, clearly recognizable cartoon donkey with four legs, a long face, prominent ears, a tail, and a mane — visually unmistakable as a donkey
- The donkey has a caricature human head (bald, large ears, wide smile — clearly a fictional/satirical cartoon character, not a real person) placed on the donkey body
- A small cartoon plane is rendered directly beneath the enemy's feet, as if the enemy is surfing or riding on top of it; the plane moves together with the enemy as a single unit
- The enemy (with plane) is centered on screen
- The enemy continuously moves up and down in a looping idle animation; the vertical range and speed should feel natural and slightly unpredictable (e.g., using a subtle sine-wave or randomized easing pattern); the plane moves in sync with the enemy at all times
- The enemy visually reacts when hit (shake or flash animation layered on top of the idle movement)

#### Throw Mechanic
- The player clicks anywhere on the screen to throw the currently equipped burrito at the enemy
- Each click triggers a burrito projectile animation flying toward the enemy, rendered as a large burrito in the tier's distinct color with its trail effect
- Each hit deals damage based on the currently equipped burrito tier, modified by any active special ability
- Click feedback is immediate (visual impact effect on enemy)
- Each level has a maximum burrito throw limit; once the limit is reached, no further throws are possible for that level
- The throw limit per level is calculated as: limit = ceil(enemy HP / current tier damage) × 2, capped at a minimum of 10 and a maximum of 40
- When the throw limit is reached and the enemy is still alive, the defeat state triggers

#### Compact HUD
- The HUD is minimal and non-cluttered, displayed as a single compact bar at the top of the screen
- All HUD elements are smaller in size to avoid obscuring gameplay
- Elements displayed left to right in a single row:
  - **Ammo Counter:** Displayed first (leftmost), clearly visible, format: e.g., «Burritos: 18 / 20»; updates in real time with each throw
  - **Health Bar:** Displayed immediately after the ammo counter in the same row; starts at 100 HP (default for level 1); decreases with each successful hit; when HP reaches 0, victory state triggers
  - **Coin Balance:** Displayed at the far right of the HUD row
- The ammo counter is always visible and not obscured by the health bar or any other element
- When remaining throws reach 0 and the enemy is still alive, the defeat state triggers immediately
- On enemy defeat and respawn, the burrito counter resets to the newly calculated limit for the next level

#### Currency & Upgrade Panel
- Displayed as a compact collapsible or side panel to minimize screen clutter
- Shows current coin balance (also mirrored in the HUD)
- Defeating an enemy rewards a fixed coin amount (scaling per kill)
- After each kill, the enemy respawns with increased HP (scaling difficulty)
- Upgrade panel lists available burrito tiers; each tier entry shows:
  - A large color-coded burrito icon (no emoji) in the tier's distinct color
  - Tier name and special ability description
  - Unlock cost or equipped/locked status
- Player can spend coins to unlock the next tier and switch freely between unlocked tiers
- The burrito tier list is scrollable when the number of tiers exceeds the visible panel height

#### Burrito Tiers (Upgrade System)
All burrito projectiles are rendered large and visually distinct. No emoji icons are used anywhere. Each tier has a unique color and a particle/visual trail effect, plus a special ability:

- **Tier 1 — Classic Burrito:**
  - Color: Warm tan / golden brown
  - Trail: Subtle dust/crumb particle trail
  - Special Ability: None (standard single hit)
  - Default tier, no unlock cost
  - Damage: 5 per click

- **Tier 2 — Spicy Burrito:**
  - Color: Bright red-orange
  - Trail: Flame/fire particle trail
  - Special Ability: Burn — on hit, applies a burn effect that deals 3 additional damage per second for 3 seconds (total 9 bonus damage over time), visualized as small flames on the enemy
  - Unlock cost: 100 coins
  - Damage: 12 per click (plus burn)

- **Tier 3 — Mega Burrito:**
  - Color: Vivid green
  - Trail: Glowing green energy trail
  - Special Ability: Scatter Shot — on hit, the burrito explodes into 3 smaller burrito fragments that each deal 8 additional damage, for a total of 24 bonus damage on top of the base hit
  - Unlock cost: 300 coins
  - Damage: 25 per click (plus scatter)

- **Tier 4 — Galaxy Burrito:**
  - Color: Deep purple / cosmic violet
  - Trail: Cosmic particle trail with star/sparkle effects
  - Special Ability: Black Hole Pulse — on hit, triggers a brief gravitational pulse visual effect and deals 30 additional damage in a single burst, visualized as a shockwave ring expanding from the impact point
  - Unlock cost: 700 coins
  - Damage: 50 per click (plus pulse)

---

## 3. Business Rules & Logic

- Damage per click is determined by the currently equipped burrito tier's base damage; special ability bonus damage is applied on top:
  - Tier 1: 5 damage per click, no bonus
  - Tier 2: 12 damage per click + 9 burn damage over 3 seconds
  - Tier 3: 25 damage per click + 24 scatter damage (3 fragments × 8)
  - Tier 4: 50 damage per click + 30 pulse damage
- For throw limit calculation, only the base damage value of the equipped tier is used (special ability bonus damage is excluded from the formula to keep limits predictable)
- Enemy HP scales with each successive kill: HP = 100 + (kill count × 50)
- Coin reward per kill scales slightly: coins = 50 + (kill count × 10), capped at 200 coins per kill
- Burrito throw limit per level: limit = ceil(enemy HP / current tier base damage) × 2, minimum 10, maximum 40
  - The limit is calculated at the start of each level using the currently equipped tier at that moment
  - If the player switches tiers mid-level, the remaining throw count does not recalculate; only the damage per throw changes
- Only one burrito tier can be equipped at a time; the player may switch between unlocked tiers freely
- Upgrades are permanent within the session; unlocked tiers are not lost on enemy respawn
- Burn damage (Tier 2) ticks independently after each hit and does not consume additional throws
- Scatter fragments (Tier 3) apply their damage automatically on hit; no additional clicks required
- Black Hole Pulse (Tier 4) applies its bonus damage instantly on hit; no additional clicks required
- All game state (coins, unlocked tiers, kill count, current level burrito limit and remaining throws) is stored in local browser storage to persist across page refreshes
- The enemy's vertical idle animation and the plane beneath its feet move as a single unit at all times
- The plane is purely a visual element and has no independent hitbox or gameplay effect
- No emoji icons are used anywhere in the UI; burrito tiers are represented by large color-coded graphical burrito icons

---

## 4. Exceptions & Edge Cases

| Scenario | Handling |
|---|---|
| Player clicks before game starts | Clicks on Main Menu have no throw effect |
| Player has insufficient coins to upgrade | Upgrade button is visually disabled; tooltip shows required amount |
| Enemy HP drops below 0 in a single click (including ability bonus) | HP is clamped to 0; victory state triggers immediately |
| Burn damage ticks after enemy HP reaches 0 | Burn ticks are cancelled on enemy defeat; no negative HP accumulation |
| Player rapidly clicks multiple times | Each click registers independently; no click throttling, but each click consumes one throw from the limit |
| Throw limit reached with enemy still alive | No further throws accepted; defeat state triggers immediately |
| Throw limit calculation results in fewer than 10 | Minimum of 10 throws is enforced |
| Throw limit calculation results in more than 40 | Maximum of 40 throws is enforced |
| Local storage unavailable | Game runs in-session only; progress resets on refresh with a silent fallback |
| Upgrade panel overflows with many tiers | Panel becomes scrollable; all tiers remain accessible via scroll |
| HUD elements overlap or obscure each other | Ammo counter is always rendered leftmost and at full visibility; health bar and coin display are sized to fit without overlap |

---

## 5. Acceptance Criteria

- The enemy is visually recognizable as a donkey (four legs, long face, prominent ears, tail, mane) with a caricature human head
- A small cartoon plane is rendered beneath the enemy's feet and moves in sync with the enemy at all times
- The enemy continuously moves up and down during gameplay with a natural, slightly randomized idle animation
- Hit and shake animations layer correctly on top of the idle movement without visual glitches
- The HUD is compact and displayed as a single non-cluttered row at the top of the screen
- The ammo counter is the leftmost element in the HUD row and is clearly visible at all times, not obscured by the health bar
- The health bar is displayed in the same HUD row immediately after the ammo counter
- Clicking the screen successfully triggers a large, color-coded burrito projectile throw animation with the correct trail effect for the equipped tier
- No emoji icons appear anywhere in the UI; burrito tiers use large graphical color-coded icons only
- Each burrito tier projectile is visually large and uses its distinct color (tan, red-orange, vivid green, deep purple)
- Each burrito tier trail effect renders correctly (dust, flame, glowing green, cosmic sparkle)
- Tier 2 burn effect applies 3 damage/second for 3 seconds after a hit and is visually indicated on the enemy
- Tier 3 scatter shot spawns 3 fragments on hit, each dealing 8 damage, with visible fragment projectiles
- Tier 4 black hole pulse deals 30 bonus damage on hit with a visible shockwave ring effect
- Each hit visibly reduces the enemy health bar (including ability bonus damage)
- Enemy defeat triggers a victory animation and coin reward display
- Coins are correctly added to the player balance after each kill
- Burrito counter displays correctly and updates in real time with each throw
- When throws are exhausted and the enemy survives, the defeat state triggers
- On level start (including after respawn), the burrito counter resets to the correctly calculated limit
- Upgrade panel correctly reflects unlocked/locked tiers, current coin balance, tier colors, and special ability descriptions
- The burrito tier list is scrollable and all tiers are accessible when the list exceeds the panel height
- Switching to an unlocked burrito tier changes the projectile color, trail, damage value, and active special ability
- Enemy respawns after defeat with correctly scaled HP and a recalculated throw limit
- Game state persists across page refreshes via local storage

---

## 6. Out of Scope for This Version

- Multiplayer or leaderboard functionality
- User accounts or cloud save
- Audio settings or mute controls
- Mobile touch optimization
- Additional enemy types or boss variants
- Achievements or daily challenge systems
- Animated cutscenes or story mode