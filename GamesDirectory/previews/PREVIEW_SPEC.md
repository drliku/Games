# Hover preview clips: recording spec

The Games directory plays a muted, looping 10-second clip in place of a card's thumbnail when a visitor hovers over the card.
Each game needs one clip that shows real gameplay.

## Output
- **File:** `C:\Users\Sibora\Desktop\GameDirectionary\previews\<key>.mp4`. Use the key from the table below.
- **Length:** exactly 10.0 s, 30 fps.
- **Size and encoding:** 640x360 (16:9), H.264 (libx264), yuv420p, `-movflags +faststart`, no audio track.
- **File size:** aim for 1.5 MB or less. Use `-crf 28 -preset slow`. If the clip is still bigger than 2.5 MB, raise the CRF.
- **Poster:** also save `<key>.jpg`, a 640x360 frame taken from about 1 s in, quality around 80.

| key | game | local restyled copy (identical to live) |
|---|---|---|
| quiz | Planet Quiz | restyle\work\Qwji5fhESQ1q8hEZCtZkgv |
| memory | Element Match | restyle\work\XnLZ6KsrquJoLCs75mDeBK |
| maze | Neuron Maze | restyle\work\6jbZJp2xA7xEw4GeRMcP4U |
| islands | Island Connect | restyle\work\V7kaHe6JDt3naPswp7fzTy |
| circuit | Circuit Flow | restyle\work\XWdj8wm6qpRn1frHgeGuBg |
| garden | Element Garden | restyle\work\U3mX7TTW7cB2EuCT83hqE4 |
| lab | Mystery Lab | restyle\work\BvxncPSRp3CE1CcbPaQKVo |
| chess | Chess Academy | restyle\work\6GGgAW2bscfRbUiK5j5xz6 |
| geo | GeoQuest | restyle\work\WUF2t7tohjNqh2RrkryA5T |
| timeline | Timeline Master | restyle\work\6GXBWgF2YJLJwwBQZyW1eb |
| typing | Typing Sprint | restyle\work\VpawTHqRoEvGpo6RYAi584 |
| wordcross | Word Cross | restyle\work\SoHe5NbqCmRWC1kyocCRAy |
| whoami | WHO AM I? | restyle\work\2ACSBAQUGnvnoga5N4RgdD |
| next | What's Next? | restyle\work\DTdmtJDHkHZ1YoQHFPRk1B |
| first | Which Came First? | restyle\work\2CRkDaMcicC2CKKAa6FucJ |
| physics | Physics Playground | restyle\work\GnL7BzAjTYueLJYiG8Q4hQ |
| fishing | Still Waters | restyle\work\2xzmAeCZchhwAygMwgqU95 |
| password | How Strong Is Your Password? | restyle\work\R7G6iB17GnqQBhLUDoPBTy |

All the work paths above are relative to `C:\Users\Sibora\Desktop\GameDirectionary\`.

## What the clip should show
- **Real play.** A visitor should understand the game within a couple of seconds.
  - Skip the start screen, or show it for at most about 0.8 s before pressing Play.
  - Spend the rest of the clip on gameplay: answering, moving, matching, building, typing or casting.
- **Play like a good player.** Pick correct answers where the harness can know them, and make visible progress, such as score going up, a match made or a word found.
  - A single wrong answer is fine if it shows the feedback.
  - Don't sit idle for more than about 1.5 s.
- **Paced for a viewer.** Movements and clicks should be human-paced. Avoid instant, jittery bursts.
- **Clean framing.**
  - Desktop viewport 1280x720, captured then scaled to 640x360.
  - Nothing from the harness should be visible: no debug overlays, devtools or cursor artefacts.
  - Small UI text will be hard to read at 640x360. Prefer views where the action is large.
- **The first frame matters,** because it shows right as the video starts. Make it a gameplay frame, not a blank one or a loading spinner.
- **Unchanged games.** Don't modify the games themselves. Inject input only through CDP, such as `Input.dispatchMouseEvent`, `Input.dispatchKeyEvent` and `Input.insertText`. If you need help knowing the correct answer, read the page's state or DOM.

## Capturing with real timing
Headless Chrome via CDP works.
- **Capture.** Capture frames on a fixed real-time schedule, for example `Page.captureScreenshot` every 33 ms, or `Page.startScreencast` with timestamps.
- **Assemble.** Build the video with ffmpeg so that 10 s of capture becomes 10 s of video. Use the concat demuxer with per-frame durations, or `-framerate` that matches the real capture rate.
- **Check playback speed.** If screenshot capture slows the page, record for longer and/or check that animations play at a natural speed in the output.
- **Avoid port clashes.** Use OS-assigned debugging ports (`--remote-debugging-port=0`, then read `DevToolsActivePort`). Other agents record at the same time. Keep scratch files in your own subfolder.

## Verify before you report
1. Extract 4 frames, at 0 s, 3 s, 6 s and 9.5 s, and look at them.
2. Confirm the duration and size with ffprobe.

Report the file size and one line describing what the clip shows.

Do not publish anything. The coordinator publishes the directory.
