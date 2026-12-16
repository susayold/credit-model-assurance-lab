#!/usr/bin/env bash
set -euo pipefail
dir=$(mktemp -d)
cp Dockerfile service.py reference.json intake.json .dockerignore "$dir/"
docker build -t assurance:clean .
python - "$dir/service.py" <<'PY'
from pathlib import Path
import sys
p=Path(sys.argv[1])
s=p.read_text()
assert s.count("review=p>=.20")==1
p.write_text("from decimal import Decimal, ROUND_HALF_UP\n"+s.replace("review=p>=.20","review=Decimal(str(p)).quantize(Decimal('.01'),rounding=ROUND_HALF_UP)>=Decimal('.20')"))
PY
docker build -t assurance:round "$dir"
trap 'docker stop assurance-lab >/dev/null 2>&1 || true' EXIT
for stage in clean round restore; do
  tag="$stage"
  if [[ "$stage" == restore ]]; then tag=clean; fi
  image=$(docker image inspect -f '{{.Id}}' "assurance:$tag")
  docker run --read-only --rm -d --name assurance-lab -p 127.0.0.1:8765:8765 "$image"
  curl --retry 8 --retry-all-errors --retry-delay 1 -fsS http://127.0.0.1:8765/openapi.json >/dev/null
  python replay.py "$stage" "$image"
  docker stop assurance-lab
done
python replay.py summary
