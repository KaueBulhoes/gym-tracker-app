import React from 'react';
import { Scroll, Container } from './KeyboardAwareScreen.styles';

interface KeyboardAwareScreenProps {
  children: React.ReactNode;
}

/**
 * Full-screen scrollable form container that shrinks above the keyboard.
 * `behavior="padding"` is used on both platforms: with RN 0.84 edge-to-edge
 * (targetSdk 36) `adjustResize` does not resize the window, so the view must
 * add the keyboard overlap itself. KeyboardAvoidingView only pads by the
 * overlap with its own frame, so it does not double-count if the window does
 * resize.
 */
const KeyboardAwareScreen: React.FC<KeyboardAwareScreenProps> = ({ children }) => (
  <Container behavior="padding">
    <Scroll>{children}</Scroll>
  </Container>
);

export default KeyboardAwareScreen;
