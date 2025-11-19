
import React, { useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';

interface OverlayProps {
  isOpen: boolean;
  onClose: () => void;
  anchorRef: React.RefObject<HTMLElement>;
  children?: React.ReactNode;
  width?: string | number;
  className?: string;
  align?: 'start' | 'end' | 'center';
}

export const Overlay = ({ 
  isOpen, 
  onClose, 
  anchorRef, 
  children, 
  width = 'auto', 
  className = '',
  align = 'start'
}: OverlayProps) => {
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);

  useLayoutEffect(() => {
    if (isOpen && anchorRef.current) {
      const updatePosition = () => {
        const rect = anchorRef.current!.getBoundingClientRect();
        const scrollX = window.scrollX;
        const scrollY = window.scrollY;

        let left = rect.left + scrollX;
        
        if (align === 'end') {
          left = rect.right + scrollX; 
        } else if (align === 'center') {
          left = rect.left + scrollX + (rect.width / 2);
        }

        // Basic positioning: Bottom Left aligned to target
        setPosition({
          top: rect.bottom + scrollY + 6, // 6px gap
          left: left
        });
      };
      
      updatePosition();
      // Update on resize/scroll to keep attached
      window.addEventListener('resize', updatePosition);
      window.addEventListener('scroll', updatePosition, true);
      
      return () => {
        window.removeEventListener('resize', updatePosition);
        window.removeEventListener('scroll', updatePosition, true);
      };
    }
  }, [isOpen, anchorRef, align]);

  if (!isOpen) return null;

  return createPortal(
    <>
      {/* Invisible backdrop to catch clicks outside */}
      <div 
        className="fixed inset-0 z-[60] bg-transparent" 
        onClick={(e) => {
          e.stopPropagation();
          onClose();
        }} 
      />
      
      {/* Floating Content - Unopinionated wrapper */}
      <div 
        className={`fixed z-[60] animate-in fade-in zoom-in-95 duration-100 ${className}`}
        style={{ 
          top: position?.top ?? 0, 
          left: position?.left ?? 0,
          width: width,
          visibility: position ? 'visible' : 'hidden'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {children}
      </div>
    </>,
    document.body
  );
};
