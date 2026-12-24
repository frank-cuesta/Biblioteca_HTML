# Bocetos de la cafetería — ronda 1 (2026-12-23): cuatro estilos, el mismo lugar

1 maqueta cálida · 2 pintado tipo anime · 3 miniatura de juguete · 4 ilustración en papel. Falta que Frank elija.

Se hacen con Blender como librería (`pip install bpy OpenEXR opencv-python-headless`). `scene.py st=1..4 w=1600 spp=110 out=…` arma el lugar completo por código; los estilos 2 y 4 se calculan con `pass=1` y se pintan con `npr.py`; `fin.py` da el brillo final a 1 y 3. Las rutas apuntan a `/tmp/caf`.
