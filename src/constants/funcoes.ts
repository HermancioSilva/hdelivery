import { supabase } from "@/utils/supabase";

export const verificaAutorizacao = async ({id}: {id: string}) => {
      // Evita consultar o Supabase se não houver user.id válido
      if (!id) {
        return false;
      }

      try {
        const { data, error } = await supabase
          .from('hd_autorizacao')
          .select('id')
          .eq('user_id', id)
          .maybeSingle();

        if (error) {
          console.error('Erro Supabase:', error.message);
          return false;
        } else {
            if (!data) {
                return false;
            }else{
                return true;
            }
          
        }
      } catch (error) {
        console.error('Erro inesperado ao verificar autorização:', error);
        return false;
  }
};

export const verificaEmpresa = async ({id}: {id: string}) => {
      // Evita consultar o Supabase se não houver user.id válido
      if (!id) {
        return false;
      }

      try {
        const { data, error } = await supabase
          .from('hd_empresa')
          .select('id')
          .eq('user_id', id)
          .maybeSingle();

        if (error) {
          console.error('Erro Supabase:', error.message);
          return false;
        } else {
            if (!data) {
                return false;
            }else{
                return true;
            }
          
        }
      } catch (error) {
        console.error('Erro inesperado ao verificar autorização:', error);
        return false;
      }
};
