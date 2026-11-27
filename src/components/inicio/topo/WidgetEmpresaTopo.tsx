import FontAwesome6 from '@expo/vector-icons/FontAwesome6'
import { Link } from 'expo-router'
import { useEffect, useState } from 'react'
import { View } from 'react-native'

import { useAuth } from '@/providers/AuthProvider'
import { supabase } from '@/utils/supabase'


const EmpresaTopo = () => {
  const { user } = useAuth()
  // Corrigido para camelCase seguindo a convenção do React
  const [autorizacaoEmpresa, setAutorizacaoEmpresa] = useState<string | null>(null)

  const perfil = async () => {
    console.log(user?.id)

    if (!user?.id) return

    const { data, error } = await supabase
      .from('autorizacao_empresa')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle()

    if (error) {
      console.log('Erro ao buscar ao buscar autorização:', error)
    } else if(data) {
      setAutorizacaoEmpresa(data.id)
    }else {
      setAutorizacaoEmpresa(null)
    }
  }

  useEffect(() => {
    perfil()
  }, [user?.id])

  return (
    <View className="gap-2">
            {autorizacaoEmpresa && (
              <Link href="/(logged)/(empresa)">
                <FontAwesome6 name="building-circle-arrow-right" size={26} color="white" />
              </Link>
            )}
    </View>
  )
}

export default EmpresaTopo