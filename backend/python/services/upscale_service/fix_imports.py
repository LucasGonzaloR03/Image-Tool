# fix_imports.py
import os
import site
import sys

def find_degradations_file():
    """Busca el archivo degradations.py en el entorno actual."""
    # Primero, intenta obtener la ruta del paquete basicsr
    try:
        import basicsr
        package_path = os.path.dirname(basicsr.__file__)
        candidate = os.path.join(package_path, 'data', 'degradations.py')
        if os.path.exists(candidate):
            return candidate
    except ImportError:
        pass
    
    # Si no funciona, busca en los site-packages del entorno virtual
    for site_dir in site.getsitepackages():
        candidate = os.path.join(site_dir, 'basicsr', 'data', 'degradations.py')
        if os.path.exists(candidate):
            return candidate
    
    # También busca en .venv local
    venv_paths = [
        '.venv/lib/python*/site-packages/basicsr/data/degradations.py',
        'venv/lib/python*/site-packages/basicsr/data/degradations.py',
        '../.venv/lib/python*/site-packages/basicsr/data/degradations.py',
    ]
    import glob
    for pattern in venv_paths:
        matches = glob.glob(pattern)
        if matches:
            return matches[0]
    
    return None

def fix_basicsr_import():
    file_path = find_degradations_file()
    if file_path and os.path.exists(file_path):
        try:
            with open(file_path, "r") as file:
                data = file.read()
            # Reemplazar la línea problemática
            if "from torchvision.transforms.functional_tensor import rgb_to_grayscale" in data:
                new_data = data.replace(
                    "from torchvision.transforms.functional_tensor import rgb_to_grayscale",
                    "from torchvision.transforms.functional import rgb_to_grayscale"
                )
                with open(file_path, "w") as file:
                    file.write(new_data)
                print(f"✓ Parche aplicado correctamente en: {file_path}")
            else:
                print("✓ El archivo ya estaba parcheado o no contiene la línea problemática.")
        except Exception as e:
            print(f"✗ Error al modificar el archivo: {e}")
    else:
        print(f"⚠️ No se encontró el archivo degradations.py. Buscado en: {file_path if file_path else 'rutas estándar'}")
        print("Posiblemente basicsr no está instalado o la estructura de directorios es diferente.")
        # Listar los directorios de site-packages para depuración
        print("Directorios site-packages buscados:")
        for site_dir in site.getsitepackages():
            print(f"  - {site_dir}")

if __name__ == "__main__":
    fix_basicsr_import()