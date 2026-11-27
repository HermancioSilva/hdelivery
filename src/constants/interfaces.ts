export interface EmpresaDados {
  id: string;
  nome: string;
  nif: string;
  descricao: string;
  contacto?: string;
  endereco?: string;
  logo_url?: string;
  capa_url?: string;
  user_id:ProfileData;
}

export interface Estabelecimento {
  id: string;
  empresa: EmpresaDados;
  nome: string;
  endereco: string;
  visivel: boolean;
  descricao: string;
  latitude?: number;
  longitude?: number;
  logo_url?: string;
  telefone?: string;
  whatsapp?: string;
  codigo_estab?: string;
}
export interface Item {
  id:number;
  nome: string;
  descricao: string;
  imagem: string;
  tipo: 'produto' | 'serviço';
  empresa:EmpresaDados;
  categoria:string;
}

export interface SubItem {
  id: string;
  item: Item;
  estabelecimento: Estabelecimento;
  preco: number;
  tempo_estimado_valor?: number;
  tempo_estimado_unidade?: string;
  tipo_atendimento?: 'domicilio' | 'local' | 'ambos';
  created_at: Date;
  updated_at: Date;
}

export interface PedidoProps {
  id:string;
  estabelecimento: Estabelecimento;
  item: Item;
  user_id: ProfileData;
  latitude: number;
  longitude: number;
  detalhes:string;
  comentario?: string;
  aceite: boolean;
  resolvido: boolean;
  created_at:Date;
  avaliacao:number;
  entregador_id:string;
  codigo_pedido:string
}
export interface PedidoItens {
  id:string;
  pedido: PedidoProps;
  item: Item;
  subitem:SubItem;
  quantidade: number;
  total: number;
  user_id: string;
  tipo: 'produto' | 'serviço';
  created_at:Date;
}

export interface Carrinho{
  id:string;
  estabelecimento: Estabelecimento;
  user_id: string;
  created_at:Date;
  updated_at:Date;
  tipo:'produto' | 'serviço';
}
export interface ItemCarrinho {
  id:string;
  carrinho: string;
  subitem:SubItem;
  quantidade: number;
  total: number;
  user_id: string;
  tipo: 'produto' | 'serviço';
  created_at:Date;
}


export interface Locais {
  id: string;
  user_id: string;
  latitude: number;
  longitude: number;
  texto: string;
}

export interface funcionario {
  id:number;
  estabelcimento:Estabelecimento;
  funcao:number;
  funcionario:ProfileData;
  created_at:Date;
  updated_at:Date;
}

export interface ProfileData {
  nome: string | null;
  numero: string | null;
  email: string | null;
  avatar_url: string | null;
  expo_push_token:string |null
}