# Living Wallpaper

A live ASCII aquarium for your desktop, on **macOS, Windows and Linux**.

An aquarium lives behind your desktop icons, drawn in tiny monospace tiles:

- hammerhead and leopard sharks
- a school of fish
- crabs and shrimp on the sand
- now and then, a pod of whales passing through on its migration: a pair and their calves

They swim through a line of text, *"Evil is whatever distracts."*, tearing up the letters, which settle back afterwards. The text is yours to change.

Every animal has a name, parents and a family. They have young, grow up, get hungry, hunt, die, and sink to the sand, where they crumble into food for the others. The whole family tree is kept in a SQLite database.

![Living Wallpaper preview](docs/preview.gif)

## What you can do

| You do | What happens |
| --- | --- |
| Move the cursor over the desktop | Adult sharks swim over and circle it. |
| Click open water | Food pellets sink. Hungry sharks, babies too, race for them. |
| Click a shark | You love it. Hearts rise, it does a happy swirl, and its name tag shows (`name · gen · family · age ♥`). |
| Edit `quote.txt` | The words change on the wallpaper within 2 seconds. |
| Do nothing | Life goes on. Babies grow, adults pair up, the old die and become food. |

## Install

```sh
git clone https://github.com/ri-ru/living-wallpaper.git
cd living-wallpaper
```

| OS | Needs | Install | Remove |
| --- | --- | --- | --- |
| **macOS** 13+ | Xcode Command Line Tools (`xcode-select --install`) | `./install.sh` | `./uninstall.sh` |
| **Windows** 10/11 | [.NET 8 SDK](https://dotnet.microsoft.com/download) (`winget install Microsoft.DotNet.SDK.8`); WebView2 is built into Windows 11 | `.\install.ps1` in PowerShell | `.\uninstall.ps1` |
| **Linux** | Python 3, GTK 3, WebKitGTK; optionally gtk-layer-shell (see below) | `./install.sh` | `./uninstall.sh` |

Linux packages:

```sh
sudo apt install python3-gi gir1.2-webkit2-4.1 gir1.2-gtklayershell-0.1     # Debian, Ubuntu
sudo dnf install python3-gobject webkit2gtk4.1 gtk-layer-shell               # Fedora
sudo pacman -S python-gobject webkit2gtk-4.1 gtk-layer-shell                 # Arch
```

Each installer:

- builds or prepares the host
- starts the wallpaper now
- makes it start at every login: a LaunchAgent on macOS, a Startup shortcut on Windows, an XDG autostart entry on Linux

Uninstalling keeps your tank and your quote.

**Just want to look?** Open `web/index.html` in any browser. Everything works except saving. Add `?quote=Your%20words` to the URL to try other words.

### Where it works

| Platform | How it sits behind the icons | Tested |
| --- | --- | --- |
| macOS | desktop-level window | ✅ daily use (M4 MacBook Air) + CI |
| Windows 11 24H2+ | child of Progman below the icon view | ✅ CI desktop (build 26100, [screenshot](docs/ci/windows-desktop-attach.png)); not yet on a home PC |
| Windows 10 / 11 before 24H2 | child of the WorkerW behind the icons | not yet tested |
| KDE Plasma, Sway, Hyprland and other wlroots desktops (Wayland) | layer-shell background layer | not yet on real hardware |
| X11 desktops (Xfce, Cinnamon, MATE, GNOME on X11 …) | desktop-type window | ✅ Docker (Xvfb) + CI ([screenshot](docs/ci/linux.png)) |
| GNOME on Wayland | desktop-type window through XWayland | not verified |

If you try it somewhere not marked ✅, please open an issue with what you saw and the log file (paths below). The details per OS are in [docs/RESEARCH.md](docs/RESEARCH.md).

## Change the words

The words come from a plain text file that is created on first run:

| OS | `quote.txt` |
| --- | --- |
| macOS | `~/Library/Application Support/LivingWallpaper/quote.txt` |
| Windows | `%APPDATA%\LivingWallpaper\quote.txt` |
| Linux | `~/.config/living-wallpaper/quote.txt` |

Save the file and the wallpaper shows the new words within 2 seconds. You don't need to restart. Line breaks are kept, so put each line where you want it.

## Lock screen

A lock screen can't run a live page on any of the three systems. So the wallpaper keeps the lock-screen picture set to **just the words**: crisp, on the tank's dark background, with no sharks. It updates the picture every 5 minutes, when you lock, and when the screen or the computer goes to sleep. If you change `quote.txt`, the lock screen follows.

| OS | How | Status |
| --- | --- | --- |
| macOS | The lock screen shows the desktop picture, which is hidden behind the aquarium, so the host sets the desktop picture. | ✅ |
| Windows | `Windows.System.UserProfile.LockScreen.SetImageFileAsync` | builds in CI; not yet tried on a PC (some editions or policies block it; see the log) |
| Linux (GNOME) | the `org.gnome.desktop.screensaver picture-uri` setting | written; not yet tried on a GNOME desktop |
| Linux (other) | no common way; skipped | — |

Your previous picture is saved the first time, and uninstalling puts it back. Run the host with `--no-lockscreen` to leave the lock screen alone.

## Make it yours

| Change | Where |
| --- | --- |
| The words | `quote.txt` (above) |
| Frame rate, cell size | `QUERY="fps=10&cell=12" ./install.sh` (PowerShell: `$env:QUERY="fps=10"; .\install.ps1`) |
| Lifespans, growth, birth rates, clutch sizes, caps, newcomers, sizes, speeds | the `SPECIES` table at the top of `web/index.html` |
| How often whales visit, how big the pod is | `WHALE_GAP_MIN`, `WHALE_POD` in `web/index.html` |
| Sinking and decay | `SINK_SPEED`, `REST_MS`, `DECAY_MS` in `web/index.html` |
| Colours | `HUES`, `FAMILY_HUES` in `web/index.html` |
| Body shapes | `width()`, `drawSwimmer()` (sharks), `drawWhale()`, `whaleSpine()` (whales) in `web/index.html` |
| A completely different scene | Replace `web/index.html`. The hosts show any page that follows [the host contract](docs/HOST_PROTOCOL.md). |

Changes to `web/` show up after a restart:

- macOS: `launchctl kickstart -k gui/$(id -u)/io.github.ri-ru.living-wallpaper`
- Windows and Linux: run the installer again

## Life in the tank

| Animal | Lives | Grows up in | Young | Behaviour |
| --- | --- | --- | --- | --- |
| Hammerhead, leopard shark | 6–8 days | 36 h | 1 per pair, at most one a day | roams; circles your cursor; eats food, fish and shrimp when hungry |
| Whale | 2–3 months | a week | 1 calf per pair, at most one every 3 days; the pod holds at most 4 whales | migrates: the whole pod passes through together every 20–90 min, calves riding above a parent's flank; then it is gone |
| Fish | 2–3 days | 8 h | clutches of 3–6 | schools; flees sharks; curious about your cursor |
| Crab | 8–12 days | a day | 1–3 | walks the sand picking up crumbs and remains |
| Shrimp | 3–4 days | 8 h | 2–4 | hops along the sand |

- **Every animal looks a little different.** Each one has its own build, fin or wing size, tail, speed, colour tint and pattern. Rarely, one is born **pale** or **dark**. The young inherit a blend of their parents, with small mutations. Click an animal to see its name tag, for example `Tiki · hammerhead · gen 3 · Anfis · 2d4h · pale, broad-finned ♥`.
- **Food chain.** Hungry sharks hunt fish and shrimp ("Kiki caught Lolo the fish"). Dead sharks and whales sink and crumble into food; small animals leave a crumb. Crabs and shrimp clean up the sand. Sharks that swim through the words get a little less hungry.
- **Newcomers.** If a species runs low, a new family of it arrives: a school swims in, crabs walk in along the sand, a pair of whales finds the tank. If the whale pod has room but nobody left to pair with (only one grown whale, or only brothers and sisters), a lone whale joins it.
- **Time away keeps counting.** When the computer sleeps or is off, the tank replays the missing time when the wallpaper starts again. Animals born meanwhile appear at the age they would be now. Those whose time ran out are recorded as dying quietly at that moment. The log shows these events as "while you were away: …".

All of these numbers are in the `SPECIES` table at the top of `web/index.html`.

## The family tree (SQLite)

| OS | `tank.sqlite` |
| --- | --- |
| macOS | `~/Library/Application Support/LivingWallpaper/` |
| Windows | `%APPDATA%\LivingWallpaper\` |
| Linux | `~/.local/share/living-wallpaper/` |

| Table / view | Contents |
| --- | --- |
| `families` | `id, name, hue, founded_at` |
| `animals` | `id, name, species, family_id → families, generation, parent_a_id → animals, parent_b_id → animals, born_at, lifespan_hours, died_at, cause_of_death, length, adult_length, fullness, love` |
| `animal_traits` | `animal_id → animals, girth, fins, tail, head, speed, tint_r, tint_g, tint_b, variant (common/pale/dark), pattern_seed` |
| `events` | `id, at, kind, animal_id → animals, text`. Kinds: `opened`, `arrived`, `born`, `fed`, `loved`, `eaten`, `died`, `returned`, `visit`. |
| `meta` | `last_seen_ms` (when the wallpaper last ran, for replaying time away) |
| `babies` (view) | every animal that has parents, with the parents' and family's names |
| `alive` (view) | animals that have not died |
| `census` (view) | living animals per species, and the latest generation |
| `sharks` (view) | the sharks only |

```sh
sqlite3 -header -column ~/Library/Application\ Support/LivingWallpaper/tank.sqlite "select * from census"
sqlite3 -header -column ~/Library/Application\ Support/LivingWallpaper/tank.sqlite "select * from babies"
sqlite3 -header -column ~/Library/Application\ Support/LivingWallpaper/tank.sqlite "select at, text from events order by id desc limit 20"
```

To start a fresh tank, uninstall, move `tank.sqlite` away, and install again.

**Tanks made before v2** (with a `sharks` table instead of `animals`): stop the wallpaper, back up `tank.sqlite`, and run `sqlite3 tank.sqlite < tools/migrate-v1-to-v2.sql` once. All sharks, traits and events are kept.

## How it works

```
web/                      the scene, same on every OS
  index.html              canvas aquarium: sharks, words, families, life and death
  schema.sql, load.json   all the SQL (hosts only run what the page gives them)
hosts/
  macos/main.swift        WKWebView at desktop window level
  windows/Program.cs      WebView2 attached behind the icons (WorkerW / Progman)
  linux/living_wallpaper.py  WebKitGTK on the layer-shell background, or a desktop-type window
tests/
  check_tank.py           CI: the host wrote a sane tank
  whales.test.mjs         headless page test of the whale pod
docs/
  HOST_PROTOCOL.md        what a host must do; write one for another platform
  RESEARCH.md             how live wallpapers work on each OS, existing tools, problems found
```

- **Sharks.** Each shark has a spine of 26 points. Every point follows the one in front of it, and a wave runs down the tail.
- **Whales** use the same spine but are drawn from the side, as real whales swim: the flukes beat up and down (0.18 strokes a second, faster for calves), the bend is in the rear half while the head stays still, and the flukes pitch a quarter stroke ahead. Dark back, pale throat with grooves, long pale flippers, a small dorsal fin far back, and now and then a burst of bubbles from the blowhole. Sources: [docs/RESEARCH.md](docs/RESEARCH.md#9-whale-references). Before and after: [docs/whale-before.png](docs/whale-before.png), [docs/whale-after.png](docs/whale-after.png), [docs/whale.gif](docs/whale.gif).
- **ASCII tiles.** Each frame, the sharks are drawn into a tiny canvas with one pixel per grid cell. Each lit cell becomes a monospace glyph tile, chosen by its brightness.
- **The words** are a few thousand 2-px dots on springs.
- **Hosts.** Each host is 250–400 lines and does six things: show the page behind the desktop, inject start-up data, run SQL transactions, forward the mouse where needed, watch `quote.txt`, and recover after sleep. See [docs/HOST_PROTOCOL.md](docs/HOST_PROTOCOL.md).
- **CI.** [CI](.github/workflows/ci.yml) builds and runs all three hosts on real macOS, Linux and Windows machines on every push. Each run clicks, changes the quote, and checks the database.
- **Page test.** `cd tests && npm install && npx playwright install chromium-headless-shell && npm test` loads the page in headless Chromium and checks the whale pod: the pair and calves survive the cap, the pair can have a calf, the pod travels together, and the flukes stroke while the head stays still.

## Cost

On an M4 MacBook Air, with 24 sharks, a fish school, crabs and shrimp: about **7% of one CPU core** while the desktop is visible (it was 16% before the optimisation pass). How it stays cheap:

- **10 frames a second.** The tiles snap to a 10-pixel grid, so faster frames would look the same.
- **Tiles only redraw where something changed.**
- **The words are a cached image**; only the dots a shark has knocked loose are drawn, in one batch.
- **Slow things on a slow layer.** The light, sand, drifting specks and the log update twice a second.
- **Nothing is drawn while windows cover the desktop.** The web engine stops on its own.
- **Whale visits** cost tiles only while the pod is on screen. Measured in headless Chromium (1470×956, 20 s window, `?seed=7`): no whale ~600 draws a frame; the old single whale 854; the new single whale 784; the new pod of two adults and a calf 891 (+4% over the old whale, for about a minute every 20–90 min).

**On battery (macOS) it switches off completely.** The tank is saved, the desktop keeps the still words picture, and the animation comes back when you plug in. Start the host with `--keep-on-battery` to keep it running anyway. Windows and Linux don't do this yet.

## Troubleshooting

| Problem | Try |
| --- | --- |
| Nothing shows | Read the log: macOS `~/Library/Logs/living-wallpaper/err.log`, Windows `%APPDATA%\LivingWallpaper\log.txt`, Linux `~/.local/state/living-wallpaper/log.txt`. |
| Blank after the computer wakes | The hosts reload after sleep. If it stays blank, restart the wallpaper and open an issue with the log. |
| macOS: "this SDK is not supported by the compiler" | The Command Line Tools shipped an SDK newer than their compiler. `install.sh` falls back to an installed macOS 15 SDK; otherwise update the Command Line Tools. |
| Windows: black wallpaper | Edit the Startup shortcut and add `--no-layered` to its arguments (see RESEARCH.md §3). |
| Try it without installing | Run the host with `--windowed`, for example `python3 hosts/linux/living_wallpaper.py --windowed`. |

## Credits

The ASCII sharks were inspired by a shark animation that [@stackedlol](https://x.com/stackedlol/status/2113123074115830201) posted on X. The default words are from Franz Kafka's Zürau aphorisms. All code here is original and MIT-licensed.

## What was done
- 2026-12-16: whales live as a pod (a pair and up to two calves, cap 4) that breeds and passes through together; new side-view whale with an up-and-down fluke stroke, pale throat grooves, long flippers and bubble blows; whales fit the screen; page test in CI (10037b4, bcfb0b5)
- 2026-11-23: the tank is always capped at 1 whale: at startup and every minute, extra whales swim away, the biggest stays (7522c59)
- 2026-11-23: only one whale lives in the tank and passes through alone; Yono died, Vero stays (89e0266)
- 2026-11-22: top layer erases only the tiles drawn last frame; each glyph changes about every 6 s; family colour on every living swimmer's back (6ab4c6c)
