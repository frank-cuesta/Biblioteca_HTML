export LD_LIBRARY_PATH=/nix/store/6npnyqxndwnrj7gbqwx7k7ks6ddqwv1m-onetbb-2022.3.0/lib
cd /tmp/caf/v3 && python3 exporta.py "$@" | grep -v "^drw\|^total\|sondas"; unset LD_LIBRARY_PATH; cd /home/claude/biblioteca_html/src && python3 build.py /tmp/dist/index.html | tail -1
