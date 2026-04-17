const API_URL = "http://127.0.0.1:5000/api";

export const crearUsuario = async (data) => {
  const response = await fetch(`${API_URL}/usuarios`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(data)
  });
  
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const error = new Error(errorData.error || 'Error en el registro');
    error.response = { status: response.status, data: errorData };
    throw error;
  }

  return await response.json();
};

export const obtenerDepartamentos = async () => {
  try {
    const response = await fetch(`${API_URL}/departamentos`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Error HTTP: ${response.status}`);
    }
    
    return await response.json(); // Esperamos: [{ id_departamento: 1, nombre: "Amazonas" }, ...]
  } catch (error) {
    console.error('E al obtener departamentos:', error);
    throw error;
  }
};

export const obtenerPlatillos = async () => {
  try {
    const response = await fetch(`${API_URL}/platillos`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Error HTTP: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('Error al obtener platillos:', error);
    throw error;
  }
};