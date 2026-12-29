import React from 'react';
import { Linking, Modal } from 'react-native';
import { APP_RELEASE_CHANNEL, APP_VERSION_NAME } from '../../constants/appVersion';
import { useAppUpdateCheck } from '../../hooks/useAppUpdateCheck';
import { useAppUpdateStore } from '../../stores/appUpdateStore';
import {
    ActionsRow,
    Backdrop,
    ErrorText,
    LaterButton,
    LaterButtonText,
    ModalCard,
    ModalMessage,
    ModalOverlay,
    ModalTitle,
    NotesScroll,
    UpdateButton,
    UpdateButtonText,
    VersionText,
} from './AppUpdateModal.styles';

/** Self-contained: runs the update check and shows the prompt when a newer APK is published. */
const AppUpdateModal: React.FC = () => {
    useAppUpdateCheck();

    const release = useAppUpdateStore(state => state.release);
    const status = useAppUpdateStore(state => state.status);
    const dismissedVersionCode = useAppUpdateStore(state => state.dismissedVersionCode);
    const dismiss = useAppUpdateStore(state => state.dismiss);
    const [openError, setOpenError] = React.useState<string | null>(null);

    const isRequired = status === 'required';
    const visible =
        release !== null &&
        (isRequired || (status === 'optional' && dismissedVersionCode !== release.versionCode));

    if (!release) {
        return null;
    }

    const handleUpdate = () => {
        setOpenError(null);
        Linking.openURL(release.apkUrl).catch(() => {
            setOpenError('Não foi possível abrir o download. Tente novamente.');
        });
    };

    const handleDismiss = () => {
        if (!isRequired) {
            dismiss();
        }
    };

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            statusBarTranslucent
            onRequestClose={handleDismiss}
        >
            <ModalOverlay>
                {/* Backdrop behind the card (sibling, not parent): nothing in
                    the card competes for touches, so the notes can scroll. */}
                <Backdrop
                    onPress={handleDismiss}
                    disabled={isRequired}
                    accessibilityLabel={isRequired ? undefined : 'Fechar aviso de atualização'}
                />
                <ModalCard>
                    <ModalTitle>
                        {isRequired ? 'Atualização obrigatória' : 'Nova versão disponível'}
                    </ModalTitle>
                    <VersionText>
                        {APP_VERSION_NAME} → {release.versionName}
                        {APP_RELEASE_CHANNEL === 'dev' ? ' (dev)' : ''}
                    </VersionText>
                    {release.notes ? (
                        <NotesScroll
                            nestedScrollEnabled
                            persistentScrollbar
                            showsVerticalScrollIndicator
                        >
                            <ModalMessage>{release.notes}</ModalMessage>
                        </NotesScroll>
                    ) : null}
                    <ModalMessage>
                        {isRequired
                            ? 'Esta versão não é mais compatível. Baixe a nova versão para continuar usando o app.'
                            : 'Toque em Atualizar, aguarde o download e abra o arquivo para instalar. Seus dados são mantidos.'}
                    </ModalMessage>
                    {openError ? <ErrorText>{openError}</ErrorText> : null}
                    <ActionsRow>
                        {isRequired ? null : (
                            <LaterButton onPress={handleDismiss} accessibilityLabel="Agora não">
                                <LaterButtonText>Agora não</LaterButtonText>
                            </LaterButton>
                        )}
                        <UpdateButton
                            onPress={handleUpdate}
                            accessibilityLabel={`Baixar versão ${release.versionName}`}
                        >
                            <UpdateButtonText>Atualizar</UpdateButtonText>
                        </UpdateButton>
                    </ActionsRow>
                </ModalCard>
            </ModalOverlay>
        </Modal>
    );
};

export default AppUpdateModal;
