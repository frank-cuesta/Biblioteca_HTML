# empaqueta una carpeta de horno, zona por zona para no quedarse sin memoria:  ya.sh /tmp/caf/v3/h2/
cd /tmp/caf/v3; for z in s a j p; do LD_LIBRARY_PATH=/nix/store/6npnyqxndwnrj7gbqwx7k7ks6ddqwv1m-onetbb-2022.3.0/lib python3 exporta.py "$1" - - $z | grep " max \|quitadas\|Error"; done
cd /home/claude/biblioteca_html/src && python3 build.py /tmp/dist/index.html | tail -1
