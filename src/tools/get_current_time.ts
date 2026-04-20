export const getCurrentTimeDef = {
  type: "function",
  function: {
    name: "get_current_time",
    description: "Obtiene la fecha y hora actual del sistema. Útil para ubicarte temporalmente en las respuestas al usuario.",
    parameters: {
      type: "object",
      properties: {
        format: {
          type: "string",
          description: "Formato deseado (opcional). Por defecto es ISO.",
        }
      },
      required: []
    }
  }
};

export const executeGetCurrentTime = async (args: any): Promise<string> => {
  return new Date().toLocaleString("es-ES", { timeZoneName: "short" });
};
