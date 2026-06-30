export type Demand = {
  id?: string;

  title: string;

  category: string;

  description: string;

  status: 'Aberto' | 'Em andamento' | 'Resolvido';

  createdAt: string;
};