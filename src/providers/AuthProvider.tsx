import { supabase } from '@/utils/supabase';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { User } from '@supabase/supabase-js';
import React, { createContext, useContext, useEffect, useState } from 'react';

export type FuncaoSlug = 'gerente' | 'admin' | 'entregador' | null;

export interface PapelAtivoModel {
  id?: string;
  empresa: string;
  funcao?: number;
  funcao_nome?: string;
  funcao_slug: FuncaoSlug;
}

interface AuthContextProps {
  user: User | null;
  setAuth: (authUser: User | null) => void;
  isFuncionario: boolean;
  papelAtivo: PapelAtivoModel | null;
  ativarModoFuncionario: (papel: PapelAtivoModel) => Promise<void>;
  atualizarPapelAtivo: (papel: PapelAtivoModel | null) => Promise<void>;
  loadingContexto: boolean;
  logout: () => Promise<void>;
  latitude: number | null;
  longitude: number | null;
  setLatitude: (lat: number | null) => void;
  setLongitude: (lng: number | null) => void;
}

const STORAGE_KEY = '@app_contexto_ativo';

const AuthContext = createContext({} as AuthContextProps);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isFuncionario, setIsFuncionario] = useState<boolean>(false);
  const [papelAtivo, setPapelAtivo] = useState<PapelAtivoModel | null>(null);
  const [loadingContexto, setLoadingContexto] = useState<boolean>(true);

  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);

  const setAuth = (authUser: User | null) => {
    setUser(authUser);
    if (!authUser) {
      setIsFuncionario(false);
      setPapelAtivo(null);
      setLatitude(null);
      setLongitude(null);
    }
  };

  const logout = async () => {
    try {
      setLoadingContexto(true);
      if (user?.id) {
        const { error: pushTokenError } = await supabase
          .from('profiles')
          .update({ expo_push_token: null })
          .eq('user_id', user.id);
        if (pushTokenError) throw pushTokenError;
      }

      await supabase.auth.signOut();
      await AsyncStorage.removeItem(STORAGE_KEY);
      setUser(null);
      setIsFuncionario(false);
      setPapelAtivo(null);
      setLatitude(null);
      setLongitude(null);
    } catch (error) {
      console.error('Erro ao efetuar logout completo:', error);
    } finally {
      setLoadingContexto(false);
    }
  };

  useEffect(() => {
    const inicializarContextoTrabalho = async () => {
      if (!user) {
        setIsFuncionario(false);
        setPapelAtivo(null);
        setLoadingContexto(false);
        return;
      }

      try {
        setLoadingContexto(true);

        const salvo = await AsyncStorage.getItem(STORAGE_KEY);
        if (salvo) {
          const parsed = JSON.parse(salvo) as PapelAtivoModel;
          setPapelAtivo(parsed);
        }

        const { data } = await supabase
          .from('hd_funcionarios')
          .select('id')
          .eq('user_id', user.id)
          .limit(1);

        setIsFuncionario(Boolean(data && data.length > 0));
      } catch (error) {
        console.error('Erro ao inicializar contexto de trabalho:', error);
      } finally {
        setLoadingContexto(false);
      }
    };

    inicializarContextoTrabalho();
  }, [user]);

  const ativarModoFuncionario = async (papel: PapelAtivoModel) => {
    try {
      const { empresa, funcao_slug } = papel;
      if (!user?.id || !empresa || !funcao_slug) return;

      const funcaoId =
        papel.funcao ??
        (funcao_slug === 'gerente' ? 1 : funcao_slug === 'entregador' ? 3 : undefined);

      if (!funcaoId) return;

      const novoPapel: PapelAtivoModel = {
        ...papel,
        funcao: funcaoId,
      };

      setPapelAtivo(novoPapel);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(novoPapel));

      await supabase
        .from('hd_funcionarios')
        .update({ ativo: false })
        .eq('user_id', user.id)
        .eq('hd_empresa', empresa);

      await supabase
        .from('hd_funcionarios')
        .update({ ativo: true })
        .eq('user_id', user.id)
        .eq('hd_empresa', empresa)
        .eq('funcao', funcaoId);
    } catch (error) {
      console.error('Erro ao ativar modo funcionário:', error);
    }
  };

  const atualizarPapelAtivo = async (papel: PapelAtivoModel | null) => {
    try {
      if (!papel || !papel.funcao_slug) {
        await AsyncStorage.removeItem(STORAGE_KEY);
        setPapelAtivo(null);
        return;
      }

      if (papel.funcao_slug === 'admin') {
        const novoPapelAdmin: PapelAtivoModel = {
          id: papel.id ?? user?.id,
          empresa: papel.empresa,
          funcao: 1,
          funcao_nome: 'Administrador',
          funcao_slug: 'admin',
        };
        setPapelAtivo(novoPapelAdmin);
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(novoPapelAdmin));
      } else if (papel.funcao_slug === 'gerente' || papel.funcao_slug === 'entregador') {
        await ativarModoFuncionario(papel);
      } else {
        await AsyncStorage.removeItem(STORAGE_KEY);
        setPapelAtivo(null);
      }
    } catch (error) {
      console.error('Erro ao atualizar papel ativo:', error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        setAuth,
        isFuncionario,
        papelAtivo,
        ativarModoFuncionario,
        atualizarPapelAtivo,
        loadingContexto,
        logout,
        latitude,
        setLatitude,
        longitude,
        setLongitude,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);