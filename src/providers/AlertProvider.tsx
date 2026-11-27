import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { CustomButton } from '@/components/ui/custom-button';
import { createContext, ReactNode, useContext, useState } from 'react';

interface AlertOptions {
  title?: string;
  message: string;
  textConfirm?: string;
  textCancel?: string;
  onConfirm?: () => void;
  onCancel?: () => void;
}

interface AlertContextData {
  showAlert: (options: AlertOptions | string) => void;
  hideAlert: () => void;
}

const AlertContext = createContext<AlertContextData>({} as AlertContextData);

export function AlertProvider({ children }: { children: ReactNode }) {
  const [visible, setVisible] = useState(false);
  const [options, setOptions] = useState<AlertOptions>({
    title: '',
    message: '',
  });

  const showAlert = (newOptions: AlertOptions | string) => {
    const resolvedOptions: AlertOptions = 
      typeof newOptions === 'string' 
        ? { message: newOptions } 
        : newOptions;

    setOptions(resolvedOptions);

    if (resolvedOptions.message && resolvedOptions.message.length > 1) {
      setVisible(true);
    }
  };

  const hideAlert = () => {
    setVisible(false);
    setOptions({ title: '', message: '' });
  };

  return (
    <AlertContext.Provider value={{ showAlert, hideAlert }}>
      {children}

      <AlertDialog open={visible} onOpenChange={(isOpen) => {
        if (!isOpen) hideAlert();
      }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{options.title || 'Atenção'}</AlertDialogTitle>
            <AlertDialogDescription>{options.message}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="flex-row gap-2">
            {options.textCancel && (
              <CustomButton
                title={options.textCancel}
                onPress={() => {
                  options.onCancel?.();
                  hideAlert();
                }}
                style={{ backgroundColor: 'transparent', borderWidth: 1, borderColor: '#d1d5db' }}
                textStyle={{ color: 'inherit' }}
                className="flex-1 bg-gray-200 dark:bg-gray-800 p-3"
              />
            )}
            <CustomButton
              title={options.textConfirm || 'OK'}
              onPress={() => {
                options.onConfirm?.();
                hideAlert();
              }}
              className="flex-1 p-3"
            />
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AlertContext.Provider>
  );
}

export function useGlobalAlert() {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error('useGlobalAlert deve ser usado dentro de um AlertProvider');
  }
  return context;
}