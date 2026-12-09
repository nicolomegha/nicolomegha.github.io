// Il 3D parte solo se il browser ha WebGL; altrimenti si mostra la versione testo.
export function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}
