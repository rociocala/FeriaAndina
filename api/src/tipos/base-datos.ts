export interface ResultadoConsulta {
  rows: unknown[];
}

export interface ClienteBaseDatos {
  query(consulta: string, parametros: readonly unknown[]): Promise<ResultadoConsulta>;
  release(): void;
}

export interface BaseDatos {
  query(consulta: string, parametros: readonly unknown[]): Promise<ResultadoConsulta>;
  connect?(): Promise<ClienteBaseDatos>;
}
