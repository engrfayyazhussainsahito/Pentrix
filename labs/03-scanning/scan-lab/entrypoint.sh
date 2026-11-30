#!/usr/bin/env bash
# Starts the daemons for one fictional host. ROLE is web, infra, files, or ghost.
set -euo pipefail
IP="$(hostname -i | awk '{print $1}')"
render() { sed "s/@IP@/$IP/g" "$1" > "$2"; }
mkdir -p /run/sshd /var/run/vsftpd/empty /var/log/samba /var/lib/samba
start_ssh() { ssh-keygen -A >/dev/null; render /opt/lab/conf/sshd_config /etc/ssh/sshd_lab.conf; /usr/sbin/sshd -D -f /etc/ssh/sshd_lab.conf & }

case "${ROLE:?set ROLE}" in
  web)
    mkdir -p /var/www/lab && cp -a /opt/lab/content/web80/. /var/www/lab/
    render /opt/lab/conf/nginx-web.conf /etc/nginx/conf.d/lab.conf
    rm -f /etc/nginx/sites-enabled/default
    start_ssh
    exec nginx -g 'daemon off;' ;;
  infra)
    render /opt/lab/conf/redis.conf /etc/redis/lab.conf
    render /opt/lab/conf/snmpd.conf /etc/snmp/lab.conf
    redis-server /etc/redis/lab.conf & sleep 1
    redis-cli -h "$IP" SET session:1001 "user=alice;role=staff" >/dev/null
    redis-cli -h "$IP" SET config:api_key "LAB-FAKE-KEY-0000" >/dev/null
    redis-cli -h "$IP" SET note "fictional training data" >/dev/null
    start_ssh
    exec snmpd -f -C -c /etc/snmp/lab.conf ;;
  files)
    mkdir -p /srv/ftp /srv/smb && cp -a /opt/lab/content/ftp/. /srv/ftp/ && cp -a /opt/lab/content/smb/. /srv/smb/
    render /opt/lab/conf/vsftpd.conf /etc/vsftpd-lab.conf
    render /opt/lab/conf/smb.conf /etc/samba/lab.conf
    /usr/sbin/vsftpd /etc/vsftpd-lab.conf &
    exec smbd -F -s /etc/samba/lab.conf --no-process-group ;;
  ghost)
    start_ssh; wait ;;
  *) echo "unknown ROLE" >&2; exit 1 ;;
esac
