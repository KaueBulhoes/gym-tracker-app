import React from 'react';
import { Modal } from 'react-native';
import {
    ActionsRow,
    CancelButton,
    CancelButtonText,
    ConfirmButton,
    ConfirmButtonText,
    ModalCard,
    ModalMessage,
    ModalOverlay,
    ModalTitle,
} from './ConfirmModal.styles';

interface ConfirmModalProps {
    visible: boolean;
    title: string;
    message?: string;
    confirmLabel: string;
    cancelLabel?: string;
    /** Paints the confirm button with the error color. */
    destructive?: boolean;
    onConfirm: () => void;
    /** Called by "Cancelar", overlay tap and Android back. */
    onCancel: () => void;
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({
    visible,
    title,
    message,
    confirmLabel,
    cancelLabel = 'Cancelar',
    destructive = false,
    onConfirm,
    onCancel,
}) => (
    <Modal
        visible={visible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={onCancel}
    >
        <ModalOverlay onPress={onCancel} accessibilityLabel="Fechar confirmação">
            <ModalCard onStartShouldSetResponder={() => true}>
                <ModalTitle>{title}</ModalTitle>
                {message ? <ModalMessage>{message}</ModalMessage> : null}
                <ActionsRow>
                    <CancelButton onPress={onCancel} accessibilityLabel={cancelLabel}>
                        <CancelButtonText>{cancelLabel}</CancelButtonText>
                    </CancelButton>
                    <ConfirmButton
                        $destructive={destructive}
                        onPress={onConfirm}
                        accessibilityLabel={confirmLabel}
                    >
                        <ConfirmButtonText $destructive={destructive}>{confirmLabel}</ConfirmButtonText>
                    </ConfirmButton>
                </ActionsRow>
            </ModalCard>
        </ModalOverlay>
    </Modal>
);

export default ConfirmModal;
