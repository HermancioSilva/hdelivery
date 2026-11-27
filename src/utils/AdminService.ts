import * as Location from 'expo-location';
import { user_id } from "./interfaces";
import { sendPushNotification2 as sendPushNotification } from "./notificacoesPush";
import { supabase } from "./supabase";

export class AdminService {

  /**
   * Envia um pedido para o utilizador se tornar agente.
   * O ID do pedido é inserido na coluna 'outros'.
   */
  static async solicitarSerAgente(
    userId: string, 
    nomeUsuario: string, 
    motivo: string,
    facebook: string,
    instagram: string
  ): Promise<boolean> {
    try {
      // 1. Inserir o pedido
      const { data: pedido, error: errorPedido } = await supabase
        .from('pedidoagente')
        .insert({
          user_id: userId,
          texto: motivo,
          facebook: facebook,
          instagram: instagram,
        })
        .select()
        .single();

      if (errorPedido) throw errorPedido;

      // 2. Buscar administradores
      const { data: admins, error: errorAdmins } = await supabase
        .from('profiles')
        .select('id, push')
        .eq('admin', true);

      if (errorAdmins) throw errorAdmins;

      // 3. Notificações para Admins (coluna 'outros')
      if (admins && admins.length > 0) {
        const mensagemNotificacao = `Novo pedido de Agente: ${nomeUsuario} aguarda aprovação.`;

        const notificacoesAdmin = admins.map(admin => ({
          tipo: 'pedido_agente', 
          receptor: admin.id,
          message: mensagemNotificacao,
          outros: pedido.id, // ID na coluna 'outros' conforme solicitado
        }));

        await supabase.from('notificacao').insert(notificacoesAdmin);

        for (const admin of admins) {
          if (admin.push) {
            await sendPushNotification({
              push: admin.push,
              texto: mensagemNotificacao,
              tipo: 'pedido_agente',
              id: pedido.id
            });
          }
        }
      }
      return true;
    } catch (error: any) {
      console.error('Erro ao processar pedido:', error.message);
      return false;
    }
  }

  /**
   * Aceita o pedido e notifica o utilizador (usando a coluna 'outros')
   */
  static async aceitarPedidoAgente(pedido: any): Promise<boolean> {
    try {
      const { error: errPedido } = await supabase
        .from('pedidoagente')
        .update({ aceite: true })
        .eq('id', pedido.id);

      if (errPedido) throw errPedido;

      const { error: errProfile } = await supabase
        .from('profiles')
        .update({ is_agent: true })
        .eq('id', pedido.user_id);

      if (errProfile) throw errProfile;

      const msg = "Parabéns! O seu pedido de agente foi aprovado.";
      
      await supabase.from('notificacao').insert({
        tipo: 'resposta_pedido_agente',
        receptor: pedido.user_id,
        message: msg,
        outros: pedido.id // ID na coluna 'outros'
      });

      if (pedido.profiles?.push) {
        await sendPushNotification({
          push: pedido.profiles.push,
          texto: msg,
          tipo: 'resposta_pedido_agente',
          id: pedido.id
        });
      }

      return true;
    } catch (error) {
      console.error('Erro ao aceitar agente:', error);
      return false;
    }
  }

  /**
   * Rejeita o pedido e notifica o utilizador (usando a coluna 'outros')
   */
  static async rejeitarPedidoAgente(pedido: any, motivoRejeicao?: string): Promise<boolean> {
    try {
      const { error: errPedido } = await supabase
        .from('pedidoagente')
        .update({ aceite: false })
        .eq('id', pedido.id);

      if (errPedido) throw errPedido;

      const msg = motivoRejeicao || "Lamentamos, mas o seu pedido para se tornar agente não foi aprovado.";
      
      await supabase.from('notificacao').insert({
        tipo: 'resposta_pedido_agente',
        receptor: pedido.user_id,
        message: msg,
        outros: pedido.id // ID na coluna 'outros'
      });

      if (pedido.profiles?.push) {
        await sendPushNotification({
          push: pedido.profiles.push,
          texto: msg,
          tipo: 'resposta_pedido_agente',
          id: pedido.id
        });
      }

      return true;
    } catch (error) {
      console.error('Erro ao rejeitar agente:', error);
      return false;
    }
  }

  /**
 * Envia um pedido para ativar o serviço de Aluguer Rápido.
 * Notifica todos os administradores.
 */
static async solicitarServicoRapido(userId: string, nomeUsuario: string): Promise<boolean> {
  try {
    // 1. Inserir o pedido na tabela (assumindo que tens uma tabela para estes pedidos ou usando a geral)
    // Se não tiveres uma tabela específica, podes usar uma genérica ou criar 'pedidorapido'
    const { data: pedido, error: errorPedido } = await supabase
      .from('pedidorapido') 
      .insert({
        user_id: userId,
      })
      .select()
      .single();

    if (errorPedido) throw errorPedido;

    // 2. Buscar administradores
    const { data: admins, error: errorAdmins } = await supabase
      .from('profiles')
      .select('id, push')
      .eq('admin', true);

    if (errorAdmins) throw errorAdmins;

    // 3. Notificar Administradores
    if (admins && admins.length > 0) {
      const msg = `Solicitação de Aluguer Rápido: ${nomeUsuario} deseja ativar o serviço.`;

      const notificacoesAdmin = admins.map(admin => ({
        tipo: 'pedido_servico_rapido',
        receptor: admin.id,
        message: msg,
        outros: pedido.id, 
      }));

      await supabase.from('notificacao').insert(notificacoesAdmin);

      for (const admin of admins) {
        if (admin.push) {
          await sendPushNotification({
            push: admin.push,
            texto: msg,
            tipo: 'pedido_servico_rapido',
            id: pedido.id
          });
        }
      }
    }
    return true;
  } catch (error: any) {
    console.error('Erro ao solicitar serviço rápido:', error.message);
    return false;
  }
}

/**
   * Aceita o pedido de serviço rápido e ativa a funcionalidade no perfil do utilizador.
   */
  static async aceitarServicoRapido(pedido: any): Promise<boolean> {
    try {
      console.log('Aceitando serviço rápido para pedido:', pedido.id);
      // 1. Atualizar o status do pedido
      const { error: errPedido } = await supabase
        .from('pedidorapido')
        .update({ aceite: true })
        .eq('id', pedido.id);

      if (errPedido) throw errPedido;

      // 2. Ativar a permissão 'rapido' no perfil do utilizador
      const { error: errProfile } = await supabase
        .from('profiles')
        .update({ rapido: true })
        .eq('id', pedido.user_id.id);

      if (errProfile) throw errProfile;

      // 3. Notificar o utilizador
      const msg = "Excelente! O seu acesso ao Aluguer Rápido foi ativado com sucesso.";
      
      await supabase.from('notificacao').insert({
        tipo: 'resposta_pedido_rapido',
        receptor: pedido.user_id.id,
        message: msg,
        outros: pedido.id 
      });

      if (pedido.profiles?.push) {
        await sendPushNotification({
          push: pedido.user_id.push,
          texto: msg,
          tipo: 'resposta_pedido_rapido',
          id: pedido.id
        });
      }

      return true;
    } catch (error) {
      console.error('Erro ao aceitar serviço rápido:', error);
      return false;
    }
  }

  /**
   * Rejeita o pedido de serviço rápido.
   */
  static async rejeitarServicoRapido(pedido: any, motivoRejeicao?: string): Promise<boolean> {
    try {
      // 1. Atualizar o status do pedido
      const { error: errPedido } = await supabase
        .from('pedidorapido')
        .update({ aceite: false })
        .eq('id', pedido.id);

      if (errPedido) throw errPedido;

      // 2. Notificar o utilizador sobre a rejeição
      const msg = motivoRejeicao || "O seu pedido para ativar o Aluguer Rápido não foi aprovado de momento.";
      
      await supabase.from('notificacao').insert({
        tipo: 'resposta_pedido_rapido',
        receptor: pedido.user_id.id,
        message: msg,
        outros: pedido.id
      });

      if (pedido.profiles?.push) {
        await sendPushNotification({
          push: pedido.user.push,
          texto: msg,
          tipo: 'resposta_pedido_rapido',
          id: pedido.id
        });
      }

      return true;
    } catch (error) {
      console.error('Erro ao rejeitar serviço rápido:', error);
      return false;
    }
  }

    /**
   * Aceita o pedido e notifica o utilizador (usando a coluna 'outros')
   */
  static async EnviarLocalizacao({sender, receptor, geo}:{sender: any, receptor: user_id, geo: Location.LocationObject}): Promise<boolean> {
    try {
      const {data, error: errPedido } = await supabase
        .from('localPartilha')
        .insert({ 
          sender_id: sender.id,
          receptor_id: receptor.id,
          latitude: geo.coords.latitude,
          longitude: geo.coords.longitude,
          geo:`POINT(${geo.coords.longitude} ${geo.coords.latitude})`
        }).select().single();

      if (errPedido) throw errPedido;

      const msg =`${sender.name} partilhou a sua localização consigo.`;
      
      await supabase.from('notificacao').insert({
        tipo: 'local_partilhado',
        receptor: receptor.id,
        message: msg,
        outros: data?.id // ID na coluna 'outros'
      });

      if (receptor.push) {
        await sendPushNotification({
          push: receptor.push,
          texto: msg,
          tipo: 'local_partilhado',
          id: data?.id
        });
      }

      return true;
    } catch (error) {
      console.error('Erro ao partilhar localização:', error);
      return false;
    }
  }

}