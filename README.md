# Some Nights in the Office — Gator Gary's Night Shift

A retro, top-down, FNAF-style survival horror game in a single HTML file.

You're the night guard at Gator Gary's pizzeria. Survive from 12 AM to 6 AM by watching the cameras, checking the hall lights and shutting the doors, all without running out of power.

## Play

Open `index.html` in a browser.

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

## The band (15 animatronics)

| Name | From | How it works |
| --- | --- | --- |
| Sprocket (blue) | Night 1 | Stage → left side → left door. Block him and he returns to the stage. |
| Penny Canary (yellow) | Night 1 | Stage → Dining Hall → right door. Block her and she returns to the stage. |
| Gary the Gator (green) | Night 1 | Starts in the Workshop. Stare at his camera for 3 seconds to push him back a room. |
| Hattie Hippo (pink) | Night 3 | Dining Hall → right door. Only moves while unwatched; laughs when she moves. |
| Tangles (grey) | Night 2 | Crawls the vents and can switch shafts. Seal the vent door it reaches. |
| Fizz (orange cat) | Night 2 | Hides in the Arcade booth. If camera 4 is ignored, she sprints to the left door. |
| Nibbles (rat) | Night 2 | Never attacks, but eats 8% power if the left door is open when he arrives. |
| Pop (jack-in-the-box) | Night 3 | Wind the Backstage music box on camera 2. If it runs out, nothing stops him. |
| Clyde Crab | Night 3 | Ignores doors. Hold the left light on him for 1.5 seconds to scare him off. |
| Mimi the Mime | Night 4 | Only moves while your cameras are on. Heads for the right door. |
| Static Stan | Night 4 | Pops up on random cameras. Look too long and he disables cameras for 6 seconds. |
| Bubbles (octopus) | Night 4 | Reaches both doors at once. Close both. |
| Hollow (empty gold suit) | Night 5 | May appear in the office when you put cameras down. Turn them back on fast. |
| Echo | Night 5 | Invisible on cameras and lights. Listen for footsteps and breathing at a door. |
| Mr. Tix | Night 5 | Walks into the office after 2 AM. Don't press anything until he leaves. |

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

Five nights of rising difficulty. Beating Night 5 unlocks Night 6 and the **Custom Night**, where you set each animatronic from 0 to 20. Progress is saved in your browser.
