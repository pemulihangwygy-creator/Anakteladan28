# QA report

master: `out/Anakteladan28_1080p60.mp4`
frames: 10452 @ 60 fps · 174.20 s
loudness: -14.45 LUFS / -1.44 dBTP

| check | result | detail |
| --- | --- | --- |
| no raster art in the build | pass |  |
| no image-generation call or <Img> use in the build | pass |  |
| every shot is built from the code art modules | pass | 9/9 |
| epidermal ridges are clipped to the pad matte | pass |  |
| snow and strata are clipped inside their ridge / crust | pass |  |
| no fish can cross the density front | pass | closest approach 52.0 px (limit 52) |
| captions respect the 18% bottom safe zone | pass | bottom 350 |
| captions respect the side margin | pass |  |
| every callout and recap tile sits inside its spoken word | pass |  |
| the cue sheet carries one VO cue per shot, at the scored frame | FAIL |  |
| master is 1080x1920 60 fps H.264 High with AAC 48 kHz 256k, faststart | pass | 1080x1920 High 60fps aac 257k faststart=true |
| master loudness hits -14 LUFS and stays under -1.0 dBTP | pass | -14.45 LUFS / -1.44 dBTP |
| frame count matches the score | pass | 10452 frames |
| contact sheet written | pass | 62 frames |

## word sync

| shot | word | frame | offset from VO start |
| --- | --- | --- | --- |
| y7 | penguapan | 7848 | 11480 ms |
| y7 | kondensasi | 7907 | 12464 ms |
| y7 | presipitasi | 7966 | 13448 ms |
| y7 | penyerapan | 8025 | 14432 ms |
| y8 | sidik | 8636 | 4872 ms |
| y8 | besi | 8715 | 6182 ms |
| y8 | gunung | 8754 | 6837 ms |
| y8 | laut | 8793 | 7491 ms |
| y8 | langit | 8833 | 8146 ms |
| y8 | air | 8872 | 8801 ms |
| y9 | insya | 10242 | 13576 ms |
