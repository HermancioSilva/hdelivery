import { ItemLocalizacao } from '@/components/inicio/outros/SeletorLocalizacao';
import { Text } from '@/components/ui/text';
import { PedidoProps } from '@/constants/interfaces';
import { useGlobalAlert } from '@/providers/AlertProvider';
import { useAuth } from '@/providers/AuthProvider';
import React, { useState } from 'react';
import { View } from 'react-native';
import AcoesPedidoCliente from './AcoesPedidoCliente';
import AcoesPedidoEmpresa from './AcoesPedidoEmpresa';

interface PedidoFooterProps {
    valorTotalGeral: number;
    pedido: PedidoProps;
    quem: 'hd_empresa'| 'entregador'
    onActualizado?:()=>void
}

export const PedidoFooter: React.FC<PedidoFooterProps> = ({valorTotalGeral,quem, pedido, onActualizado}) => {

    const {user}=useAuth()
    const { showAlert } = useGlobalAlert();
    const [localizacaoSelecionada, setLocalizacaoSelecionada] = useState<ItemLocalizacao | null>(null);
    const [detalhesPedido, setDetalhesPedido] = useState('');


     const pedir=async () => {

    }

    const efetivarCompra = () => {

         if(!localizacaoSelecionada?.latitude || !localizacaoSelecionada?.longitude){
            showAlert({ title: 'Erro', message: 'Por favor, selecione uma localização para entrega.' });
            return
        }

        showAlert({
            title: 'Efetivar Compra',
            message: `Deseja finalizar o pedido no valor total de ${valorTotalGeral.toFixed(2)} Kz?`,
            textConfirm: 'Confirmar',
            onConfirm: () => {
                pedir();
            }
        });
    };


    return (
        <View className="mt-4 gap-4 pt-4 border-t border-border">
                <AcoesPedidoEmpresa onAtualizado={onActualizado} pedido={pedido} />
        </View>
    );
}
            