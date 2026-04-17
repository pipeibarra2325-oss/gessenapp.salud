import pool from "../config/database.js";

export const obtenerPlatillos = async (req, res) => {
  try {
    const query = `
      SELECT 
        p.id_platillo as id,
        p.nombre_platillo as title,
        p.descripcion as description,
        p.imagen_url as image,
        COALESCE(p.tiempo_preparacion, 20) as "prepTimeRaw",
        p.porcion_personas as servings,
        p.categoria as category,
        p.preferencia as preference,
        LOWER(p.nivel_glucemico) as "glycemicIndexRaw",

        COALESCE(ROUND(SUM(ivn.cantidad_por_100g * (pi.cantidad / 100.0)), 1), 0) as calories,
        COALESCE(ROUND(SUM(CASE WHEN n.nombre = 'Carbohidratos' THEN ivn.cantidad_por_100g * (pi.cantidad / 100.0) END), 1), 0) as carbs,
        COALESCE(ROUND(SUM(CASE WHEN n.nombre = 'Azúcares' THEN ivn.cantidad_por_100g * (pi.cantidad / 100.0) END), 1), 0) as sugars,
        COALESCE(ROUND(SUM(CASE WHEN n.nombre = 'Grasas' THEN ivn.cantidad_por_100g * (pi.cantidad / 100.0) END), 1), 0) as fats,
        COALESCE(ROUND(SUM(CASE WHEN n.nombre = 'Proteínas' THEN ivn.cantidad_por_100g * (pi.cantidad / 100.0) END), 1), 0) as protein,
        COALESCE(ROUND(SUM(CASE WHEN n.nombre = 'Fibra' THEN ivn.cantidad_por_100g * (pi.cantidad / 100.0) END), 1), 0) as fiber,
        COALESCE(ROUND(SUM(CASE WHEN n.nombre = 'Sodio' THEN ivn.cantidad_por_100g * (pi.cantidad / 100.0) END), 1), 0) as sodium,

        ARRAY_AGG(DISTINCT CONCAT(i.nombre_ingrediente, ' (', ROUND(pi.cantidad, 1), ' ', pi.unidad, ')')) as ingredients
      FROM platillos p
      LEFT JOIN platillos_ingredientes pi ON p.id_platillo = pi.id_platillo
      LEFT JOIN ingredientes i ON pi.id_ingrediente = i.id_ingrediente
      LEFT JOIN ingrediente_valores_nutricionales ivn ON i.id_ingrediente = ivn.id_ingrediente
      LEFT JOIN nutrientes n ON ivn.id_nutriente = n.id_nutriente
      GROUP BY p.id_platillo, p.nombre_platillo, p.descripcion, p.imagen_url, 
               p.tiempo_preparacion, p.porcion_personas, p.categoria, 
               p.preferencia, p.nivel_glucemico
      ORDER BY p.nombre_platillo ASC;
    `;

    const resultado = await pool.query(query);
    // Convertir valores vacíos a valores por defecto
    const platillos = resultado.rows.map(p => {
      const caloriesNum = parseFloat(p.calories) || 0;
      const carbsNum = parseFloat(p.carbs) || 0;
      const proteinNum = parseFloat(p.protein) || 0;
      const fatsNum = parseFloat(p.fats) || 0;
      const totalMacros = carbsNum + proteinNum + fatsNum || 1;

      let caloricLevel = "Medio";
      if (caloriesNum < 200) caloricLevel = "Bajo";
      else if (caloriesNum > 400) caloricLevel = "Alto";

      // Carga glucémica estimada (aproximada)
      const glycemicLoad = p.glycemicIndex?.toLowerCase() === 'bajo'
        ? Math.round((carbsNum * 0.5))
        : Math.round((carbsNum * 1.2));

      return {
        ...p,
        prepTime: `${p.prepTimeRaw} min`,
        servings: Number(p.servings) || 2,
        glycemicIndex: `${p.glycemicIndexRaw || 'bajo'}`,
        calories: `${caloriesNum} kcal`,
        carbs: `${carbsNum}g`,
        protein: `${proteinNum}g`,
        fiber: `${parseFloat(p.fiber) || 0}g`,
        fats: `${fatsNum}g`,
        sugars: `${parseFloat(p.sugars) || 0}g`,
        sodium: `${parseFloat(p.sodium) || 0}mg`,
        caloricLevel,
        glycemicLoad: `${glycemicLoad}`,
        macroDistribution: {
          carbs: Math.round((carbsNum / totalMacros) * 100),
          protein: Math.round((proteinNum / totalMacros) * 100),
          fat: Math.round((fatsNum / totalMacros) * 100)
        },
        ingredients: p.ingredients || [],
        rating: 4.5
      };
    });

    res.status(200).json(platillos);
  } catch (error) {
    console.error("Error al obtener platillos:", error);
    res.status(500).json({
      error: "Error al obtener los platillos", details: error.message
    });
  }
};