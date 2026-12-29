# QA report

master: `out/Anakteladan28_1080p60.mp4`
frames: 10666 @ 60 fps · 177.77 s
loudness: -14.44 LUFS / -0.92 dBTP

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
| the cue sheet carries one VO cue per shot, at the scored frame | pass |  |
| master is 1080x1920 60 fps H.264 High with AAC 48 kHz 256k, faststart | FAIL | 1080x1920 High 60fps aac 255k faststart=true |
| master loudness hits -14 LUFS and stays under -1.0 dBTP | FAIL | -14.44 LUFS / -0.92 dBTP |
| frame count matches the score | pass | 10666 frames |
| contact sheet written | pass | 62 frames |

## word sync

| shot | word | frame | offset from VO start |
| --- | --- | --- | --- |
| y7 | penguapan | 8044 | 11311 ms |
| y7 | kondensasi | 8087 | 12040 ms |
| y7 | presipitasi | 8136 | 12843 ms |
| y7 | penyerapan | 8188 | 13720 ms |
| y8 | sidik | 8767 | 3648 ms |
| y8 | besi | 8824 | 4594 ms |
| y8 | gunung | 8852 | 5062 ms |
| y8 | laut | 8891 | 5721 ms |
| y8 | langit | 8919 | 6189 ms |
| y8 | air | 8959 | 6848 ms |
| y9 | insya | 10518 | 13853 ms |
