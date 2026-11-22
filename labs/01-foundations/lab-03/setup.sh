#!/usr/bin/env bash
# Builds a small, intentionally misconfigured Linux userland for practising permissions. Runs at image build time.
set -euo pipefail
for u in alice bob carol; do useradd -m -s /bin/bash "$u"; done
groupadd devs && usermod -aG devs alice && usermod -aG devs bob

mkdir -p /srv/project /srv/shared /home/bob/private
echo "quarterly numbers (fictional)" > /srv/project/report.txt
chown bob:devs /srv/project/report.txt && chmod 640 /srv/project/report.txt          # group can read, others cannot

echo "build notes (fictional)" > /srv/shared/notes.txt
chmod 666 /srv/shared/notes.txt                                                      # world-writable: a classic mistake

echo "bob's diary (fictional)" > /home/bob/private/diary.txt
chown -R bob:bob /home/bob/private && chmod 700 /home/bob/private && chmod 600 /home/bob/private/diary.txt

printf '#!/bin/sh\necho "backup finished"\n' > /usr/local/bin/backup.sh
chown root:devs /usr/local/bin/backup.sh && chmod 750 /usr/local/bin/backup.sh       # devs may run it, others may not

echo "alice ALL=(root) NOPASSWD: /usr/bin/id" > /etc/sudoers.d/alice && chmod 440 /etc/sudoers.d/alice
