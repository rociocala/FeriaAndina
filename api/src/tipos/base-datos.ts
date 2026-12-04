export interface ResultadoConsulta {
  rows: unknown[];
}

export interface BaseDatos {
  query(consulta: string, parametros: readonly unknown[]): Promise<ResultadoConsulta>;
}
