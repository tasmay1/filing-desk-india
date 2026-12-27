#!/bin/bash
# bash publish.sh <media clone> <work folder> <YYYY-MM-DD-slug>
# Saves the small source files on media-reels (longform/<name>/, covers/<name>-yt.jpg) and puts the big mp4 ALONE on the
# branch yt-upload, replacing the previous one, so the repository does not grow by 90 MB a day. Prints the two public URLs.
set -e; M="$1"; W="$2"; N="$3"; R=https://raw.githubusercontent.com/tasmay1/filing-desk-india
[ -s "$W/yt.mp4" ] && [ $(stat -c%s "$W/yt.mp4") -lt 99000000 ] || { echo "yt.mp4 missing or too big"; exit 1; }
cd "$M"; git config user.name Claude; git config user.email noreply@anthropic.com
mkdir -p longform/$N covers; cp "$W"/{script.py,shots.js,chapters.txt,youtube.json,sources.md} longform/$N/; cp "$W/thumb.jpg" covers/$N-yt.jpg
git add --sparse longform covers/$N-yt.jpg; git commit -qm "Long video source: $N" || true; git pull -q --rebase origin media-reels; git push -q origin HEAD:media-reels
B=$(git hash-object -w "$W/yt.mp4"); T=$(printf "100644 blob $B\t$N.mp4\n" | git mktree); C=$(git commit-tree $T -m "Upload copy: $N"); git push -q --force origin $C:refs/heads/yt-upload
sleep 8; for u in $R/yt-upload/$N.mp4 $R/media-reels/covers/$N-yt.jpg; do echo "$(curl -sIL -m 60 -o /dev/null -w '%{http_code}' $u) $u"; done
