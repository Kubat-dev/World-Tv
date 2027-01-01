#!/bin/sh
# Builds nexus-php.zip: the shared client files plus the PHP server. Usage: server/build.sh [target.zip]
set -e
here=$(cd "$(dirname "$0")" && pwd); root=$(dirname "$here"); out=${1:-$root/nexus-php.zip}; case $out in /*) ;; *) out=$PWD/$out ;; esac
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
mkdir "$tmp/nexus"; cp -r "$root/css" "$root/js" "$root/assets" "$tmp/nexus/"
cp -r "$here"/*.php "$here/.htaccess" "$here/KURULUM.md" "$here/inc" "$tmp/nexus/"
cp "$here/js/server.js" "$tmp/nexus/js/"; cp "$here/css/auth.css" "$tmp/nexus/css/"
# The page itself is the same as the browser edition, with the server script added before the store
sed 's|^<!-- boot -->$|<!-- boot -->\n<script src="js/server.js"></script>|' "$root/index.html" > "$tmp/nexus/inc/app.html"
rm -f "$out"; (cd "$tmp/nexus" && zip -qr "$out" .)
echo "$out"
