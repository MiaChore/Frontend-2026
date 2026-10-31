import { useCallback, useEffect, useState } from 'react';
import { addEditorChangeHandler, getCanUndo, getCanRedo, getPreviewMode, undo, redo } from '../editor.js';

type HistoryUI = {
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
};

function useHistoryUI(): HistoryUI {
  const [canUndo, setCanUndo] = useState(getCanUndo);
  const [canRedo, setCanRedo] = useState(getCanRedo);
  const onUndo = useCallback(() => undo(), []);
  const onRedo = useCallback(() => redo(), []);

  useEffect(() => {
    function sync(): void {
      setCanUndo(getCanUndo());
      setCanRedo(getCanRedo());
    }

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.defaultPrevented || event.isComposing || !event.ctrlKey
        || event.altKey || event.shiftKey || getPreviewMode()) return;

      if (event.code === 'KeyZ') {
        event.preventDefault();
        onUndo();
      } else if (event.code === 'KeyY') {
        event.preventDefault();
        onRedo();
      }
    }

    const unsubscribe = addEditorChangeHandler(sync);
    sync();
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      unsubscribe();
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onUndo, onRedo]);

  return { canUndo, canRedo, onUndo, onRedo };
}

export { useHistoryUI };
