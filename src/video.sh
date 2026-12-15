#!/bin/bash
set -eo pipefail
node movie.mjs all
python3 sound.py
node --input-type=module <<'NODE'
import fs from 'node:fs';
import {chapters,duration} from './motion.mjs';
fs.writeFileSync('chapters.txt',';FFMETADATA1\ntitle=航空渦扇發動機｜雙軸機械原理\n'+chapters.map(([start,title],i)=>'[CHAPTER]\nTIMEBASE=1/1000\nSTART='+start*1000+'\nEND='+(chapters[i+1]?.[0]??duration)*1000+'\ntitle='+title+'\n').join(''))
NODE
./render 1920 2 7 all.dat - | ffmpeg -loglevel error -f rawvideo -pix_fmt rgb24 -s:v 1920x1080 -r 30 -i - -i sound.wav -i chapters.txt -map 0:v -map 1:a -map_metadata 2 -map_chapters 2 -vf 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p' -colorspace bt709 -color_trc bt709 -color_primaries bt709 -c:v libx264 -crf 16.7 -threads 6 -preset fast -g 60 -c:a aac -b:a 176k -movflags +faststart -y ../dist/turbofan.mp4
