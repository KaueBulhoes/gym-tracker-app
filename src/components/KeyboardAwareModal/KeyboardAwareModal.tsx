import React from 'react';
import { Modal } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avoider, Overlay } from './KeyboardAwareModal.styles';

interface KeyboardAwareModalProps {
  visible: boolean;
  /** Called by the overlay tap and the Android back button. */
  onClose: () => void;
  /** Accessibility label of the dimmed overlay (closes the modal). */
  overlayAccessibilityLabel: string;
  /**
   * The card. It must stop touches from reaching the overlay
   * (`onStartShouldSetResponder={() => true}`) and should limit its own
   * height (e.g. `max-height` + inner ScrollView) so long content scrolls.
   */
  children: React.ReactNode;
}

/**
 * Transparent, centered modal whose content stays above the keyboard.
 * Same reasoning as KeyboardAwareScreen: with RN 0.84 edge-to-edge
 * (targetSdk 36) `adjustResize` no longer resizes the window, so the
 * KeyboardAvoidingView uses `behavior="padding"` on both platforms. It only
 * pads by the real overlap with its own frame, so it does not double-count
 * when the window does resize.
 */
const KeyboardAwareModal: React.FC<KeyboardAwareModalProps> = ({
  visible,
  onClose,
  overlayAccessibilityLabel,
  children,
}) => {
  const insets = useSafeAreaInsets();
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <Avoider>
        <Overlay
          onPress={onClose}
          accessibilityLabel={overlayAccessibilityLabel}
          $topInset={insets.top}
          $bottomInset={insets.bottom}
        >
          {children}
        </Overlay>
      </Avoider>
    </Modal>
  );
};

export default KeyboardAwareModal;
