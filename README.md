# Some Nights in the Office

A retro, top-down, FNAF-style survival horror game in a single HTML file.

You're the night guard at Gator Gary's pizzeria. Survive from 12 AM to 6 AM by watching the cameras, checking the hall lights and shutting the doors, all without running out of power.

## Play

Open `index.html` in a browser. The game is three files that sit side by side: `index.html` (the page), `style.css` (the look) and `script.js` (the game).

Time runs in real seconds: each in-game hour lasts **50 seconds**, so a full night (12 AM to 6 AM) takes **5 minutes**. The side panel counts down the seconds to the next hour and the time left in the shift.

 No build step or install needed. Sound on is recommended.

## Controls

| Key | Action |
| --- | --- |
| A / D | Left / right door |
| Q / E | Left / right hall light |
| Z / X / C | Left / middle / right vent door |
| W | Wind the music box (while on camera 2) |
| Space | Cameras on/off |
| 1–9 | Switch camera (or click a room on the map; 9 = vents) |

## The map

The office sits at the bottom. Rooms run down both sides to the left and right doors, and a vent maze connects the Show Stage (and the Party Room) to three grates above the office desk.

## The band (16 animatronics)

| Name | From | How it works |
| --- | --- | --- |
| Sprocket (blue) | Night 1 | Stage → left side → left door. Block him and he returns to the stage. |
| Penny Canary (yellow) | Night 1 | Stage → Dining Hall → right door. Block her and she returns to the stage. |
| Gary the Gator (green) | Night 1 | Starts in the Workshop. Stare at his camera for 3 seconds to push him back a room. |
| Hattie Hippo (pink) | Night 3 | Dining Hall → right door. Only moves while unwatched; laughs when she moves. |
| Tangles (grey) | Night 2 | Crawls the vents and can switch shafts. Seal the vent door it reaches. |
| Fizz (orange cat) | Night 2 | Hides in the Arcade booth. If camera 4 is ignored, she sprints to the left door. |
| Nibbles (rat) | Night 2 | **Keep him out.** He never jumpscares you, but shut the left door while he's at it: if it's open when he arrives he chews cables and you lose 8% power. |
| Pop (jack-in-the-box) | Night 3 | Wind the Backstage music box on camera 2. If it runs out, nothing stops him. |
| Clyde Crab | Night 3 | Ignores doors. Hold the left light on him for 1.5 seconds to scare him off. |
| Mimi the Mime | Night 4 | Only moves while your cameras are on. Heads for the right door. |
| Static Stan | Night 4 | Pops up on random cameras. Look too long and he disables cameras for 6 seconds. |
| Bubbles (octopus) | Night 4 | Reaches both doors at once. Close both. |
| Hollow (empty gold suit) | Night 5 | May appear in the office when you put cameras down. Turn them back on fast. |
| Echo | Night 5 | Invisible on cameras and lights. Listen for footsteps and breathing at a door. |
| Mr. Tix | Night 5 | Walks into the office after 2 AM with a loud bell and keeps ticking while he's there. Every button you press while he's in fills his **patience bar** (shown in the side panel and over him), and it never goes down for the rest of the night. Fill it and he gets you. |
| Dusty (vent bot) | Night 4 | **Let it in.** Friendly vent-cleaner: when it reaches a grate, keep that vent door open so it drops into the office (+6% power). Closing the vent on it gets you caught. Dusty and Tangles never wait at the same grate. |

## Notes, pay and the shop

- **Manager's note:** before each night you get a note explaining how to survive that night's new animatronics (the Custom Night note lists everyone active).
- **Payslip:** at 6 AM you're paid shift pay (more on later nights), plus $1 for every 2% power left and $4 for every close call (blocked door, sealed vent, Gary pushed back, Clyde scared off, and so on). If you get caught you still get $4 hazard pay per hour worked.
- **Prize Counter shop:** spend your wallet between nights.

| Item | Price | Effect |
| --- | --- | --- |
| Bigger Battery | $60 / $120 / $200 | +10% starting power per level (3 levels) |
| Oiled Doors | $150 | Doors and vent doors use 30% less power |
| Low-power Cameras | $120 | Cameras use half the power |
| Bright Bulbs | $90 | Lights use half the power and scare Clyde twice as fast |
| Auto-crank | $100 | Music box winds double and runs down 25% slower |
| Door Sensors | $250 | Beep and warning when something reaches a door or vent |
| Energy Drink | $40 | +20% power next night (hold 3) |
| Lucky Gator Plush | $150 | Scares off one attack next night |
| Fast Clock | $80 | 40-second hours next night (hold 3) |

Money, upgrades and items are saved in your browser.

## Versus (online multiplayer)

One player is the **night guard**; up to four others each control an animatronic and try to get into the office. Rooms use a 5-letter code.

1. Click **Versus (online)** on the title screen, enter a name, and **Create room** (or type a friend's code and **Join**).
2. Everyone picks a side: exactly one **Night guard**, and one animatronic each (Sprocket, Penny, Gary, Hattie, Tangles, Fizz, Clyde, Mimi, Bubbles, Echo or Nibbles).
3. The host can turn on **AI helpers** (Off / Easy / Medium / Hard) for the animatronics nobody picked, then presses **Start match**.
4. The guard has **3 lives**. Each time an animatronic gets in (or the power runs out), the guard loses a life, that animatronic is sent home, and the guard gets 4 seconds of safety (a power-out also restores 25% power). The guard wins by reaching 6 AM; the animatronics win as a team by catching the guard three times.
5. The results screen names the winner, shows **YOU WIN!** or **You lose.** to each player, and lists every player with their role, WIN/LOSE, how many catches each animatronic player made, and a running tally of room wins across rematches.

**Animatronic controls:** W advance · S retreat · Space attack · 1/2/3 pick a vent shaft · A/D go left/right or cross shafts. Every move has a short cooldown, and at a door you must wait 2.5 seconds before you can attack. You can't see whether a door is closed, so attacking is a gamble. If it's shut you're sent back. Each character keeps its rules: Hattie and Gary can't move while watched, Mimi only moves while the guard's cameras are on, Clyde ignores doors but flees from the hall light, and so on. You can see when the guard's camera is on your room and when a hall light is on you.

**Power coins (guard only):** there's no generator. A power coin appears in a random room every 12–20 seconds (up to 2 at once, each lasts 25 seconds), with a chime that's panned toward where it is. Find it on the cameras and click it on the map for +5% power. Animatronic players can see the coins too, so they know where the guard is likely to look.

The guard's browser runs the match and shares it with everyone through Firebase Realtime Database (anonymous sign-in). Shop upgrades are switched off in Versus so it's fair.

### Random matches and spectators

- **Find a random match** puts you in an open room that is waiting for players. If there isn't one, it opens a new room and waits for other players to find it. Rooms made with **Create a private room** can only be joined by code. The host can switch the room between open and private in the lobby.
- **Spectators:** if a room is full (5 players) or the match has already started, joining by its code lets you watch instead (up to 20 spectators). Spectators see every animatronic and the room the guard is looking at, live. In the lobby, a spectator can take a free player seat, and a player (other than the host) can switch to watching.

### Firebase setup

Publish the latest `database.rules.json`: it lets spectators join and adds an index for random matches.

- **Authentication:** Anonymous sign-in must be enabled (it is).
- **Realtime Database rules:** paste the contents of [`database.rules.json`](database.rules.json) into Firebase console → Realtime Database → Rules, and publish. They let signed-in players read rooms, let each player edit only their own entry, let only the host change the room settings, let only the guard write the live match state, and let players add only their own move commands.
- **Where to play:** Versus needs a normal web host such as GitHub Pages (or opening `index.html` from your computer). The preview page on claude.ai blocks connections to outside servers, so Versus can't connect there; single-player still works everywhere.
- The Firebase web config in `script.js` is meant to be public; the database rules are what protect the data.

## Profile

The first time you open the game it asks for your name and an avatar (any of the animatronics). Your profile badge sits on the right side of the page (above the game on narrower screens): avatar with your name underneath, and your wallet beside it. Click it any time outside a night to change your name or avatar. Your name and avatar also show in Versus lobbies.

## Choosing a night

Once you've reached Night 2, the title screen shows **Continue Night N**, **Choose a night** and **Restart from Night 1**.

- **Choose a night** lets you replay any night you've reached. Replays pay hazard pay and can still unlock achievements, and your progress doesn't move backwards.
- **Restart from Night 1** sets your progress back to Night 1. You keep your money, upgrades, cosmetics, achievements, stats, story files and Custom Night, and you can still pick any night you'd already reached.

## Map icons

Clickable icons sit on the map next to the doors, hall lights, vent doors and desk monitor, and they light up when that thing is on. When the cameras are off, each room shows its camera number, and you can click the room to watch it. When you're on camera 2, a wind-up key appears in Backstage for Pop's music box. Press **M** during a night, or use Settings, to show or hide the icons.

## Character animations

The animatronics move on the map and on their cards: they blink, bob, sway, float or glitch depending on who they are, and they hop when they move to a new spot. You can turn this off in Settings. If your device asks for reduced motion, they only blink.

## Settings and captions

**Settings** (on the title screen and in the pause menu) has sliders for master volume, sound effects, and ambience and the music box. Captions for important sounds are on by default. They appear under the game screen, with ◀ ▶ showing which side a sound comes from. Settings are saved in your browser.

## Achievements, stats and story

- **Stats and achievements** (title screen) shows nights survived, times caught and by whom, money earned, close calls, and more. It also lists 20 achievements; each one pops up when you unlock it. Test-menu (cheat) runs don't count.
- Each night from 1 to 6 unlocks a **story file**: a newspaper clipping or note about what happened at Gator Gary's. Read it from the 6:00 AM screen or later from the stats page.
- Beating the **The Whole Pizza** challenge unlocks the secret ending.

## Cosmetics

The shop also sells looks for your money: guard outfits (Hoodie, Fan Shirt, Night Owl, Gold Uniform), office decor (Plant, Desk Lamp, Gary Plushie, Neon OPEN Sign) and badge frames for your profile. You can switch outfits, and turn each decor item on or off, at any time.

## Pausing

Press **P** or **Esc**, or click **Pause** in the top corner of the side panel, to pause a night. The **Exit** button next to it asks "Quit this night?" and takes you back to the title. From the pause menu you can resume, restart the night or quit to the title. The game also pauses by itself if you switch tabs. Versus matches can't be paused.

## Resizing the layout

On computer screens you can drag the handle between the game and the control panel, and (on wide screens) the handle between How to survive and the game, to change the column widths. Double-click a handle to reset it. Your widths are remembered in your browser.

## Test menu

The title screen has a small **Test menu (cheats)** button for trying out animatronics. It lets you jump straight to Nights 1–6 or the Custom Night, with optional **Infinite power** and **No jumpscares** (attacks just bounce off). Test runs don't pay you or unlock nights.

Five nights of rising difficulty, then Night 6.

## Night 6: Real Gary

On Night 6 a smooth, detailed "Real Gary" (not pixel art) crawls up from the bottom of the web page, claws reaching one after the other and body lurching with each step, rising higher as his threat bar fills. He bellows, hisses and scrapes his claws like a real alligator, louder the closer he gets. Click him over and over to push him back (each click -7%), and fire the round **flash camera** button (or press **F**) for a big knock-back and a short stun (8-second cooldown). If the bar fills, he gets you. Mr. Tix never walks in during a Real Gary attack.

## Custom Night and challenges

Beating Night 6 unlocks the **Custom Night**. Set each of the 16 animatronics from 0 to 20 yourself, or pick a themed challenge. Beating a challenge unlocks a badge cosmetic (border colour and a title under your name), which you equip from your profile.

| Challenge | Lineup | Reward |
| --- | --- | --- |
| Ladies' Night | Penny, Hattie, Fizz, Bubbles, Mimi at 20 | Party Pink, "Ladies' Choice" |
| When Gators Attack | Gary, Hollow at 20; Sprocket, Penny at 12 | Swamp Green, "Gator Wrangler" |
| Vent-ilation Problems | Tangles, Dusty at 20; Pop, Static Stan at 12 | Ductwork Steel, "Air Quality Inspector" |
| Hands Off Policy | Mr. Tix 20; Hollow, Static Stan 15; Pop 10 | Golden Statue, "Professional Statue" |
| All-You-Can-Eat Seafood | Clyde, Bubbles at 20; Fizz 12 | Low Tide, "Seafood Survivor" |
| Pest Control Failed | Nibbles 20; Echo, Fizz 18 | Cheddar Gold, "Pest Control" |
| Silent But Deadly | Echo, Mimi at 20; Hattie 12 | Hush Purple, "The Whisperer" |
| Uncanny Valley | Real Gary all night; Gary 15; Sprocket, Penny 10 | Uncanny Red, "Too Real" |
| The Whole Pizza | Everyone at 20, plus Real Gary | Legendary Rainbow (animated), "Gator Gary's Legend" |

Progress is saved in your browser.
