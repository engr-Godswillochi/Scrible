import React, { useRef, useState, useEffect, useImperativeHandle, forwardRef } from 'react';
import { COLORS } from '../constants';

interface Props {
  isReadOnly: boolean;
  onDraw: (point: any) => void;
}

export const Canvas = forwardRef(({ isReadOnly, onDraw }: Props, ref) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [color, setColor] = useState(COLORS[0]);
  const [ctx, setCtx] = useState<CanvasRenderingContext2D | null>(null);

  useImperativeHandle(ref, () => ({
    drawPoint: (point: any) => {
       if (!ctx || !point) return;
       if (point.isEnd) {
          ctx.beginPath();
       } else {
          ctx.lineWidth = point.width || 3;
          ctx.strokeStyle = point.color || '#000';
          ctx.lineCap = 'round';
          ctx.lineTo(point.x, point.y);
          ctx.stroke();
          ctx.beginPath();
          ctx.moveTo(point.x, point.y);
       }
    },
    getImage: () => {
       return canvasRef.current ? canvasRef.current.toDataURL('image/png').split(',')[1] : '';
    }
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.width = canvas.offsetWidth;
      canvas.height = canvas.offsetHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.lineCap = 'round';
        context.lineJoin = 'round';
        setCtx(context);
      }
    }
  }, []);

  const getCoords = (e: any) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  };

  const startDrawing = (e: any) => {
    if (isReadOnly) return;
    const { x, y } = getCoords(e);
    ctx?.beginPath();
    ctx?.moveTo(x, y);
    setIsDrawing(true);
    onDraw({ x, y, color, width: 3, isEnd: true }); // Send "start" signal roughly
  };

  const draw = (e: any) => {
    if (!isDrawing || isReadOnly || !ctx) return;
    e.preventDefault();
    const { x, y } = getCoords(e);
    
    ctx.lineWidth = 3;
    ctx.strokeStyle = color;
    ctx.lineTo(x, y);
    ctx.stroke();
    
    // Reset path to ensure smooth curves in local view
    ctx.beginPath();
    ctx.moveTo(x, y);

    onDraw({ x, y, color, width: 3 });
  };

  const stopDrawing = () => {
    if (isReadOnly) return;
    setIsDrawing(false);
    ctx?.beginPath();
    onDraw({ isEnd: true });
  };

  return (
    <div className="relative w-full h-full">
      <canvas
        ref={canvasRef}
        onMouseDown={startDrawing}
        onMouseMove={draw}
        onMouseUp={stopDrawing}
        onMouseLeave={stopDrawing}
        onTouchStart={startDrawing}
        onTouchMove={draw}
        onTouchEnd={stopDrawing}
        className="block w-full h-full cursor-crosshair"
      />
      
      {!isReadOnly && (
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-white p-2 rounded-full shadow-xl border border-gray-200 flex gap-2">
          {COLORS.map((c) => (
            <button
              key={c}
              onClick={() => setColor(c)}
              className={`w-8 h-8 rounded-full border-2 ${color === c ? 'border-gray-900 scale-110' : 'border-transparent hover:scale-110'}`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      )}
    </div>
  );
});