import { useCallback, useEffect, useRef, useState } from 'react';

interface UseResizablePanelOptions {
  initialSize: number;
  minSize: number;
  maxSize: number;
  direction: 'horizontal-left' | 'horizontal-right' | 'vertical-bottom';
}

export function useResizablePanel({
  initialSize,
  minSize,
  maxSize,
  direction,
}: UseResizablePanelOptions) {
  const [size, setSize] = useState(initialSize);
  const [isDragging, setIsDragging] = useState(false);
  const startCoordRef = useRef(0);
  const startSizeRef = useRef(initialSize);

  const clamp = useCallback(
    (value: number) => Math.min(maxSize, Math.max(minSize, value)),
    [minSize, maxSize],
  );

  const onMouseDown = useCallback(
    (event: React.MouseEvent) => {
      event.preventDefault();
      startCoordRef.current =
        direction === 'vertical-bottom' ? event.clientY : event.clientX;
      startSizeRef.current = size;
      setIsDragging(true);
    },
    [direction, size],
  );

  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (event: MouseEvent) => {
      const currentCoord =
        direction === 'vertical-bottom' ? event.clientY : event.clientX;
      const delta = currentCoord - startCoordRef.current;

      let nextSize = startSizeRef.current;
      if (direction === 'horizontal-left') {
        nextSize = startSizeRef.current + delta;
      } else if (direction === 'horizontal-right') {
        nextSize = startSizeRef.current - delta;
      } else {
        nextSize = startSizeRef.current - delta;
      }

      setSize(clamp(nextSize));
    };

    const handleMouseUp = () => {
      setIsDragging(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    document.body.style.cursor =
      direction === 'vertical-bottom' ? 'row-resize' : 'col-resize';
    document.body.style.userSelect = 'none';

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    };
  }, [clamp, direction, isDragging]);

  return {
    size,
    setSize,
    isDragging,
    resizeHandleProps: {
      onMouseDown,
    },
  };
}
