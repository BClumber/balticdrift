# Once after cloning: links the finished game in as "game" and unpacks the saved 3D models
set -e; cd "$(dirname "$0")"; ln -sfn ../quest game; for f in build/*.pkl.xz; do xz -dkf "$f"; done; echo ready
