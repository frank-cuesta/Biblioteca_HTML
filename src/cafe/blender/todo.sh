cd /tmp/caf; mkdir -p fin
G='CAM\|SPR\|total\|Error\|line'
python3 cafe.py st=1 w=1400 modo=sprite spp=20 out=fin/yo 2>&1 | grep "$G"
python3 cafe.py st=1 modo=mascaras out=fin/masc 2>&1 | grep "$G"
python3 puerta.py st=1 w=1920 spp=70 que=fachada out=fin/fachada 2>&1 | grep "$G"
python3 puerta.py st=1 w=1920 spp=70 que=hoja out=fin/hoja 2>&1 | grep "$G"
python3 cafe.py st=1 w=1920 modo=cerca spp=90 out=fin/cerca 2>&1 | grep "$G"
for e in parpadeo habla sorpresa; do python3 cafe.py st=1 w=1920 modo=cerca expr=$e spp=90 out=fin/cerca_$e 2>&1 | grep "$G"; done
python3 cafe.py st=1 w=1920 modo=fondo spp=120 out=fin/fondo 2>&1 | grep "$G"
echo FIN
